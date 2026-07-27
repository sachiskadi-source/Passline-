const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String }, // absent for Google-only accounts
    googleId: { type: String },
    role: {
      type: String,
      enum: ["customer", "staff", "kitchen", "manager", "admin"],
      default: "customer",
    },
    isVerified: { type: Boolean, default: false },
    otpCode: { type: String },
    otpExpires: { type: Date },
    phone: { type: String },
    loyaltyPoints: { type: Number, default: 0 },
    favoriteItems: [{ type: mongoose.Schema.Types.ObjectId, ref: "MenuItem" }],
    dietaryPreferences: [{ type: String }], // e.g. "vegan", "gluten-free"
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
