const StaffMember = require("../models/StaffMember");
const User = require("../models/User");

// GET /api/staff
async function listStaff(req, res, next) {
  try {
    const staff = await StaffMember.find().populate("user", "name email role").populate("assignedTables");
    res.json({ staff });
  } catch (err) {
    next(err);
  }
}

// POST /api/staff — promotes an existing user to a staff role, or creates staff profile
async function addStaff(req, res, next) {
  try {
    const { userId, position, shift } = req.body;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found." });

    user.role = position === "manager" ? "manager" : position === "chef" ? "kitchen" : "staff";
    await user.save();

    const staff = await StaffMember.create({ user: userId, position, shift });
    res.status(201).json({ staff });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/staff/:id — update shift, duty status, assigned tables
async function updateStaff(req, res, next) {
  try {
    const staff = await StaffMember.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!staff) return res.status(404).json({ message: "Staff member not found." });
    res.json({ staff });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/staff/:id
async function removeStaff(req, res, next) {
  try {
    const staff = await StaffMember.findByIdAndDelete(req.params.id);
    if (!staff) return res.status(404).json({ message: "Staff member not found." });
    res.json({ message: "Staff member removed." });
  } catch (err) {
    next(err);
  }
}

module.exports = { listStaff, addStaff, updateStaff, removeStaff };
