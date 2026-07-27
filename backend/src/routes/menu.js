const router = require("express").Router();
const {
  listMenu,
  getMenuItem,
  createMenuItem,
  updateMenuItem,
  toggleAvailability,
  deleteMenuItem,
} = require("../controllers/menuController");
const { requireAuth, requireRole } = require("../middleware/auth");

router.get("/", listMenu);
router.get("/:id", getMenuItem);
router.post("/", requireAuth, requireRole("manager", "admin"), createMenuItem);
router.put("/:id", requireAuth, requireRole("manager", "admin"), updateMenuItem);
router.patch(
  "/:id/availability",
  requireAuth,
  requireRole("manager", "admin", "kitchen", "staff"),
  toggleAvailability
);
router.delete("/:id", requireAuth, requireRole("manager", "admin"), deleteMenuItem);

module.exports = router;
