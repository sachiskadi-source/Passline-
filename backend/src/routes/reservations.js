const router = require("express").Router();
const {
  createReservation,
  listReservations,
  updateReservationStatus,
} = require("../controllers/reservationController");
const { requireAuth, requireRole } = require("../middleware/auth");

router.post("/", requireAuth, createReservation);
router.get("/", requireAuth, listReservations);
router.patch("/:id/status", requireAuth, requireRole("manager", "admin", "staff"), updateReservationStatus);

module.exports = router;
