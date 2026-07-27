const InventoryItem = require("../models/InventoryItem");

// GET /api/inventory
async function listInventory(req, res, next) {
  try {
    const items = await InventoryItem.find().sort({ name: 1 });
    const lowStock = items.filter((i) => i.quantityOnHand <= i.reorderThreshold);
    res.json({ items, lowStockCount: lowStock.length });
  } catch (err) {
    next(err);
  }
}

// POST /api/inventory
async function createInventoryItem(req, res, next) {
  try {
    const item = await InventoryItem.create(req.body);
    res.status(201).json({ item });
  } catch (err) {
    next(err);
  }
}

// PUT /api/inventory/:id
async function updateInventoryItem(req, res, next) {
  try {
    const item = await InventoryItem.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!item) return res.status(404).json({ message: "Inventory item not found." });
    res.json({ item });
  } catch (err) {
    next(err);
  }
}

// POST /api/inventory/:id/restock
async function restockItem(req, res, next) {
  try {
    const { quantity } = req.body;
    const item = await InventoryItem.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Inventory item not found." });
    item.quantityOnHand += Number(quantity);
    item.lastRestockedAt = new Date();
    await item.save();
    res.json({ item });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/inventory/:id
async function deleteInventoryItem(req, res, next) {
  try {
    const item = await InventoryItem.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: "Inventory item not found." });
    res.json({ message: "Inventory item removed." });
  } catch (err) {
    next(err);
  }
}

module.exports = { listInventory, createInventoryItem, updateInventoryItem, restockItem, deleteInventoryItem };
