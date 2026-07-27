const router = require("express").Router();
const { demandForecast, stockoutPredictions, assistant } = require("../controllers/aiController");
const { requireAuth, requireRole } = require("../middleware/auth");

router.get("/forecast", requireAuth, requireRole("manager", "admin", "kitchen"), demandForecast);
router.get("/stockouts", requireAuth, requireRole("manager", "admin", "kitchen"), stockoutPredictions);
router.post("/assistant", requireAuth, assistant); // available to customers and staff alike

module.exports = router;
