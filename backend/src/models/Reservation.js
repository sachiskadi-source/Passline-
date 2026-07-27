const mongoose = require("mongoose");

const reservationSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    partySize: { type: Number, required: true },
    requestedTime: { type: Date, required: true },
    table: { type: mongoose.Schema.Types.ObjectId, ref: "Table" },
    status: {
      type: String,
      enum: ["queued", "confirmed", "seated", "completed", "cancelled", "no-show"],
      default: "queued",
    },
    queuePosition: { type: Number },
    estimatedWaitMinutes: { type: Number },
    notes: { type: String, default: "" },
    notifiedAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Reservation", reservationSchema);
