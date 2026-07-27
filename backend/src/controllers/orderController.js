const Order = require("../models/Order");
const MenuItem = require("../models/MenuItem");
const InventoryItem = require("../models/InventoryItem");
const Table = require("../models/Table");
const Notification = require("../models/Notification");

const TAX_RATE = 0.05;

async function nextTicketNumber() {
  const last = await Order.findOne().sort({ ticketNumber: -1 }).select("ticketNumber");
  return last ? last.ticketNumber + 1 : 1001;
}

// POST /api/orders — customer places an order (validates live availability first)
async function createOrder(req, res, next) {
  try {
    const { tableId, items, orderType } = req.body;
    if (!items?.length) return res.status(400).json({ message: "Order must include at least one item." });

    const menuItemIds = items.map((i) => i.menuItemId);
    const menuItems = await MenuItem.find({ _id: { $in: menuItemIds } });

    const unavailable = [];
    const orderItems = items.map((requested) => {
      const menuItem = menuItems.find((m) => String(m._id) === requested.menuItemId);
      if (!menuItem || !menuItem.isAvailable) {
        unavailable.push(requested.menuItemId);
        return null;
      }
      return {
        menuItem: menuItem._id,
        name: menuItem.name,
        price: menuItem.price,
        quantity: requested.quantity || 1,
        notes: requested.notes || "",
      };
    });

    if (unavailable.length) {
      return res.status(409).json({
        message: "Some items just went out of stock. Please remove them and try again.",
        unavailableItemIds: unavailable,
      });
    }

    const subtotal = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const tax = Math.round(subtotal * TAX_RATE * 100) / 100;
    const total = Math.round((subtotal + tax) * 100) / 100;

    const order = await Order.create({
      ticketNumber: await nextTicketNumber(),
      customer: req.user?._id,
      table: tableId || undefined,
      orderType: orderType || "dine-in",
      items: orderItems,
      subtotal,
      tax,
      total,
    });

    if (tableId) {
      await Table.findByIdAndUpdate(tableId, { currentOrder: order._id, status: "occupied" });
    }

    // Bump popularity counters (used for "bestseller" tagging / recommendations)
    await Promise.all(
      orderItems.map((i) =>
        MenuItem.findByIdAndUpdate(i.menuItem, { $inc: { ordersServedTotal: i.quantity } })
      )
    );

    req.io?.emit("order:new", { order }); // kitchen display listens for this
    res.status(201).json({ order });
  } catch (err) {
    next(err);
  }
}

// GET /api/orders — kitchen/staff view (all) or customer view (own orders)
async function listOrders(req, res, next) {
  try {
    const { status } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (req.user.role === "customer") filter.customer = req.user._id;

    const orders = await Order.find(filter).populate("table").sort({ createdAt: -1 }).limit(200);
    res.json({ orders });
  } catch (err) {
    next(err);
  }
}

// GET /api/orders/:id
async function getOrder(req, res, next) {
  try {
    const order = await Order.findById(req.params.id).populate("table").populate("customer", "name email");
    if (!order) return res.status(404).json({ message: "Order not found." });
    res.json({ order });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/orders/:id/status — kitchen/staff advances the ticket through the pass
async function updateOrderStatus(req, res, next) {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found." });

    order.status = status;
    if (status === "ready") order.readyAt = new Date();
    if (status === "served") order.servedAt = new Date();

    // Deduct linked inventory once the kitchen marks the order ready
    if (status === "ready") {
      await deductInventoryForOrder(order);
    }

    await order.save();

    if (order.customer && ["preparing", "ready", "served"].includes(status)) {
      const messages = {
        preparing: "Your order is being prepared.",
        ready: "Your order is ready!",
        served: "Enjoy your meal!",
      };
      await Notification.create({
        user: order.customer,
        type: "order_update",
        message: messages[status],
        relatedOrder: order._id,
      });
      req.io?.to(`user:${order.customer}`).emit("notification:new", { message: messages[status] });
    }

    req.io?.emit("order:updated", { order });
    res.json({ order });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/orders/:id/items/:menuItemId — advance a single item's kitchen status
async function updateOrderItemStatus(req, res, next) {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found." });

    const item = order.items.find((i) => String(i.menuItem) === req.params.menuItemId);
    if (!item) return res.status(404).json({ message: "Item not found on this order." });
    item.status = status;

    // If every item is ready, bump the whole order to ready automatically
    if (order.items.every((i) => i.status === "ready" || i.status === "served")) {
      order.status = "ready";
      order.readyAt = new Date();
      await deductInventoryForOrder(order);
    } else if (order.status === "new") {
      order.status = "preparing";
    }

    await order.save();
    req.io?.emit("order:updated", { order });
    res.json({ order });
  } catch (err) {
    next(err);
  }
}

// POST /api/orders/:id/bill — generates the final bill and marks payment
async function billOrder(req, res, next) {
  try {
    const { paymentMethod } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found." });

    order.status = "billed";
    order.paymentStatus = "paid";
    order.paymentMethod = paymentMethod || "cash";
    await order.save();

    if (order.table) {
      await Table.findByIdAndUpdate(order.table, { status: "cleaning", currentOrder: null });
    }

    req.io?.emit("order:billed", { order });
    res.json({ order });
  } catch (err) {
    next(err);
  }
}

async function deductInventoryForOrder(order) {
  const menuItems = await MenuItem.find({ _id: { $in: order.items.map((i) => i.menuItem) } });
  const ops = [];
  for (const orderItem of order.items) {
    const menuItem = menuItems.find((m) => String(m._id) === String(orderItem.menuItem));
    if (!menuItem?.linkedInventory?.length) continue;
    for (const link of menuItem.linkedInventory) {
      ops.push(
        InventoryItem.findByIdAndUpdate(link.item, {
          $inc: { quantityOnHand: -link.qtyPerServing * orderItem.quantity },
        })
      );
    }
  }
  await Promise.all(ops);
}

module.exports = {
  createOrder,
  listOrders,
  getOrder,
  updateOrderStatus,
  updateOrderItemStatus,
  billOrder,
};
