const mongoose = require("mongoose");

const staffMemberSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    position: {
      type: String,
      enum: ["server", "chef", "host", "cashier", "manager"],
      required: true,
    },
    shift: { type: String, enum: ["morning", "evening", "night"], default: "morning" },
    isOnDuty: { type: Boolean, default: false },
    assignedTables: [{ type: mongoose.Schema.Types.ObjectId, ref: "Table" }],
    ordersHandledToday: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("StaffMember", staffMemberSchema);
