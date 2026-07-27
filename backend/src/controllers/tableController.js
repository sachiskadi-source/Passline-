const Table = require("../models/Table");

// GET /api/tables — floor plan / live status
async function listTables(req, res, next) {
  try {
    const tables = await Table.find().sort({ number: 1 }).populate("currentOrder");
    res.json({ tables });
  } catch (err) {
    next(err);
  }
}

// POST /api/tables — manager/admin
async function createTable(req, res, next) {
  try {
    const table = await Table.create(req.body);
    res.status(201).json({ table });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/tables/:id/status
async function updateTableStatus(req, res, next) {
  try {
    const { status } = req.body;
    const update = { status };
    if (status === "occupied") update.occupiedSince = new Date();
    if (status === "available") {
      update.occupiedSince = null;
      update.currentOrder = null;
    }

    const table = await Table.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!table) return res.status(404).json({ message: "Table not found." });
    req.io?.emit("table:updated", { table });
    res.json({ table });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/tables/:id
async function deleteTable(req, res, next) {
  try {
    const table = await Table.findByIdAndDelete(req.params.id);
    if (!table) return res.status(404).json({ message: "Table not found." });
    res.json({ message: "Table removed." });
  } catch (err) {
    next(err);
  }
}

module.exports = { listTables, createTable, updateTableStatus, deleteTable };
