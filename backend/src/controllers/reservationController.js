const Reservation = require("../models/Reservation");
const Table = require("../models/Table");
const Notification = require("../models/Notification");
const { estimateWaitMinutes } = require("../utils/forecast");

// POST /api/reservations — customer joins the queue or books a slot
async function createReservation(req, res, next) {
  try {
    const { partySize, requestedTime, notes } = req.body;
    const availableTables = await Table.countDocuments({
      status: "available",
      capacity: { $gte: partySize },
    });

    const queueLength = await Reservation.countDocuments({ status: { $in: ["queued", "confirmed"] } });
    const estimatedWaitMinutes = estimateWaitMinutes({
      queueLength,
      tablesAvailable: availableTables,
    });

    const reservation = await Reservation.create({
      customer: req.user._id,
      partySize,
      requestedTime: requestedTime || new Date(),
      notes,
      status: availableTables > 0 ? "confirmed" : "queued",
      queuePosition: availableTables > 0 ? null : queueLength + 1,
      estimatedWaitMinutes,
    });

    req.io?.emit("reservation:created", { reservation });
    res.status(201).json({ reservation });
  } catch (err) {
    next(err);
  }
}

// GET /api/reservations — staff view of the full queue/book; customers see only their own
async function listReservations(req, res, next) {
  try {
    const filter = ["customer"].includes(req.user.role) ? { customer: req.user._id } : {};
    const reservations = await Reservation.find(filter)
      .populate("customer", "name email phone")
      .populate("table")
      .sort({ createdAt: 1 });
    res.json({ reservations });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/reservations/:id/status — staff seats/cancels/completes a reservation
async function updateReservationStatus(req, res, next) {
  try {
    const { status, tableId } = req.body;
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) return res.status(404).json({ message: "Reservation not found." });

    reservation.status = status;
    if (tableId) reservation.table = tableId;

    if (status === "seated" && tableId) {
      await Table.findByIdAndUpdate(tableId, { status: "occupied", occupiedSince: new Date() });
    }

    await reservation.save();

    if (["confirmed", "seated"].includes(status)) {
      await Notification.create({
        user: reservation.customer,
        type: "reservation_update",
        message:
          status === "seated"
            ? "Your table is ready — please head to the host stand."
            : "Your reservation is confirmed.",
        relatedReservation: reservation._id,
      });
      req.io?.to(`user:${reservation.customer}`).emit("notification:new", {
        message: status === "seated" ? "Your table is ready!" : "Reservation confirmed.",
      });
    }

    // Re-sequence queue positions for everyone still queued
    await resequenceQueue(req.io);

    req.io?.emit("reservation:updated", { reservation });
    res.json({ reservation });
  } catch (err) {
    next(err);
  }
}

async function resequenceQueue(io) {
  const queued = await Reservation.find({ status: "queued" }).sort({ createdAt: 1 });
  await Promise.all(
    queued.map((r, idx) => Reservation.findByIdAndUpdate(r._id, { queuePosition: idx + 1 }))
  );
  io?.emit("queue:resequenced");
}

module.exports = { createReservation, listReservations, updateReservationStatus };
