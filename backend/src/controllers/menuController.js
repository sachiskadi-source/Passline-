const MenuItem = require("../models/MenuItem");

// GET /api/menu — public, live availability included
async function listMenu(req, res, next) {
  try {
    const { category, availableOnly, veg } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (availableOnly === "true") filter.isAvailable = true;
    if (veg === "true") filter.isVeg = true;

    const items = await MenuItem.find(filter).sort({ category: 1, name: 1 });
    res.json({ items });
  } catch (err) {
    next(err);
  }
}

// GET /api/menu/:id
async function getMenuItem(req, res, next) {
  try {
    const item = await MenuItem.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Menu item not found." });
    res.json({ item });
  } catch (err) {
    next(err);
  }
}

// POST /api/menu — manager/admin
async function createMenuItem(req, res, next) {
  try {
    const item = await MenuItem.create(req.body);
    req.io?.emit("menu:updated", { type: "created", item });
    res.status(201).json({ item });
  } catch (err) {
    next(err);
  }
}

// PUT /api/menu/:id — manager/admin (also used by kitchen to toggle availability quickly)
async function updateMenuItem(req, res, next) {
  try {
    const item = await MenuItem.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!item) return res.status(404).json({ message: "Menu item not found." });
    req.io?.emit("menu:updated", { type: "updated", item });
    res.json({ item });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/menu/:id/availability — fast toggle, used constantly on the floor
async function toggleAvailability(req, res, next) {
  try {
    const item = await MenuItem.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Menu item not found." });
    item.isAvailable = req.body.isAvailable ?? !item.isAvailable;
    await item.save();
    req.io?.emit("menu:availability", { itemId: item._id, isAvailable: item.isAvailable });
    res.json({ item });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/menu/:id
async function deleteMenuItem(req, res, next) {
  try {
    const item = await MenuItem.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: "Menu item not found." });
    req.io?.emit("menu:updated", { type: "deleted", itemId: req.params.id });
    res.json({ message: "Menu item deleted." });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listMenu,
  getMenuItem,
  createMenuItem,
  updateMenuItem,
  toggleAvailability,
  deleteMenuItem,
};
