const Order = require("../models/Order");
const User = require("../models/User");
const Reservation = require("../models/Reservation");

// GET /api/analytics/sales?range=7d
async function salesSummary(req, res, next) {
  try {
    const since = rangeToDate(req.query.range || "7d");
    const orders = await Order.find({ paymentStatus: "paid", createdAt: { $gte: since } });

    const totalRevenue = orders.reduce((s, o) => s + o.total, 0);
    const totalOrders = orders.length;
    const avgOrderValue = totalOrders ? Math.round((totalRevenue / totalOrders) * 100) / 100 : 0;

    // Revenue per day for the chart
    const byDay = {};
    for (const o of orders) {
      const day = o.createdAt.toISOString().slice(0, 10);
      byDay[day] = (byDay[day] || 0) + o.total;
    }
    const dailyRevenue = Object.entries(byDay)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, revenue]) => ({ date, revenue: Math.round(revenue * 100) / 100 }));

    // Top-selling items
    const itemTotals = {};
    for (const o of orders) {
      for (const i of o.items) {
        itemTotals[i.name] = (itemTotals[i.name] || 0) + i.quantity;
      }
    }
    const topItems = Object.entries(itemTotals)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 8)
      .map(([name, quantity]) => ({ name, quantity }));

    res.json({ totalRevenue, totalOrders, avgOrderValue, dailyRevenue, topItems });
  } catch (err) {
    next(err);
  }
}

// GET /api/analytics/operations — turnaround times, wait times, table utilization
async function operationsSummary(req, res, next) {
  try {
    const since = rangeToDate(req.query.range || "7d");
    const orders = await Order.find({ createdAt: { $gte: since }, readyAt: { $ne: null } });

    const prepTimes = orders
      .map((o) => (o.readyAt - o.placedAt) / 60000)
      .filter((m) => m >= 0 && m < 180);
    const avgPrepTimeMinutes = prepTimes.length
      ? Math.round((prepTimes.reduce((s, v) => s + v, 0) / prepTimes.length) * 10) / 10
      : 0;

    const reservations = await Reservation.find({ createdAt: { $gte: since } });
    const avgWaitMinutes = reservations.length
      ? Math.round(
          (reservations.reduce((s, r) => s + (r.estimatedWaitMinutes || 0), 0) / reservations.length) * 10
        ) / 10
      : 0;

    res.json({
      avgPrepTimeMinutes,
      avgWaitMinutes,
      totalOrdersProcessed: orders.length,
      totalReservations: reservations.length,
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/analytics/customers
async function customersSummary(req, res, next) {
  try {
    const customers = await User.find({ role: "customer" }).select("name email loyaltyPoints createdAt");
    const orders = await Order.find({ paymentStatus: "paid" });

    const spendByCustomer = {};
    for (const o of orders) {
      if (!o.customer) continue;
      const key = String(o.customer);
      spendByCustomer[key] = (spendByCustomer[key] || 0) + o.total;
    }

    const enriched = customers
      .map((c) => ({
        id: c._id,
        name: c.name,
        email: c.email,
        loyaltyPoints: c.loyaltyPoints,
        totalSpend: Math.round((spendByCustomer[String(c._id)] || 0) * 100) / 100,
        joinedAt: c.createdAt,
      }))
      .sort((a, b) => b.totalSpend - a.totalSpend);

    res.json({ customers: enriched, totalCustomers: enriched.length });
  } catch (err) {
    next(err);
  }
}

function rangeToDate(range) {
  const days = { "1d": 1, "7d": 7, "30d": 30, "90d": 90 }[range] || 7;
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
}

module.exports = { salesSummary, operationsSummary, customersSummary };
