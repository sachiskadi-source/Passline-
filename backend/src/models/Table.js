const mongoose = require("mongoose");

const tableSchema = new mongoose.Schema(
  {
    number: { type: Number, required: true, unique: true },
    capacity: { type: Number, required: true, default: 2 },
    zone: { type: String, default: "Main Floor" }, // e.g. "Patio", "Bar"
    status: {
      type: String,
      enum: ["available", "occupied", "reserved", "cleaning"],
      default: "available",
    },
    currentOrder: { type: mongoose.Schema.Types.ObjectId, ref: "Order" },
    occupiedSince: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Table", tableSchema);
