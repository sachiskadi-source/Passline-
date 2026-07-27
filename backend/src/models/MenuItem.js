const mongoose = require("mongoose");

const menuItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    category: { type: String, required: true }, // e.g. "Starters", "Mains", "Desserts", "Drinks"
    price: { type: Number, required: true },
    imageUrl: { type: String, default: "" },
    isAvailable: { type: Boolean, default: true },
    isVeg: { type: Boolean, default: true },
    tags: [{ type: String }], // "spicy", "bestseller", "chef-special"
    prepTimeMinutes: { type: Number, default: 15 },
    linkedInventory: [
      {
        item: { type: mongoose.Schema.Types.ObjectId, ref: "InventoryItem" },
        qtyPerServing: { type: Number, default: 1 },
      },
    ],
    ordersServedTotal: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("MenuItem", menuItemSchema);
