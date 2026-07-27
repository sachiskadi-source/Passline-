const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema(
  {
    menuItem: { type: mongoose.Schema.Types.ObjectId, ref: "MenuItem", required: true },
    name: { type: String, required: true }, // snapshot at order time
    price: { type: Number, required: true }, // snapshot at order time
    quantity: { type: Number, required: true, default: 1 },
    notes: { type: String, default: "" }, // "no onions"
    status: {
      type: String,
      enum: ["queued", "preparing", "ready", "served"],
      default: "queued",
    },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    ticketNumber: { type: Number, required: true, unique: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    table: { type: mongoose.Schema.Types.ObjectId, ref: "Table" },
    orderType: { type: String, enum: ["dine-in", "takeaway"], default: "dine-in" },
    items: [orderItemSchema],
    status: {
      type: String,
      enum: ["new", "preparing", "ready", "served", "billed", "cancelled"],
      default: "new",
    },
    subtotal: { type: Number, required: true, default: 0 },
    tax: { type: Number, required: true, default: 0 },
    total: { type: Number, required: true, default: 0 },
    paymentStatus: { type: String, enum: ["unpaid", "paid"], default: "unpaid" },
    paymentMethod: { type: String, enum: ["cash", "card", "upi", "unpaid"], default: "unpaid" },
    placedAt: { type: Date, default: Date.now },
    readyAt: { type: Date },
    servedAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);
