const mongoose = require("mongoose");

const inventoryItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    unit: { type: String, required: true, default: "kg" }, // kg, l, pcs
    quantityOnHand: { type: Number, required: true, default: 0 },
    reorderThreshold: { type: Number, required: true, default: 5 },
    costPerUnit: { type: Number, default: 0 },
    supplier: { type: String, default: "" },
    lastRestockedAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model("InventoryItem", inventoryItemSchema);
