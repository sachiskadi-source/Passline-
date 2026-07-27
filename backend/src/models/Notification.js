const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: {
      type: String,
      enum: ["order_update", "table_ready", "reservation_update", "promo", "system"],
      default: "system",
    },
    message: { type: String, required: true },
    isRead: { type: Boolean, default: false },
    relatedOrder: { type: mongoose.Schema.Types.ObjectId, ref: "Order" },
    relatedReservation: { type: mongoose.Schema.Types.ObjectId, ref: "Reservation" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Notification", notificationSchema);
