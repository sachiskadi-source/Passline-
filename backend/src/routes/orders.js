const router = require("express").Router();
const {
  createOrder,
  listOrders,
  getOrder,
  updateOrderStatus,
  updateOrderItemStatus,
  billOrder,
} = require("../controllers/orderController");
const { requireAuth, requireRole } = require("../middleware/auth");

router.post("/", requireAuth, createOrder);
router.get("/", requireAuth, listOrders);
router.get("/:id", requireAuth, getOrder);
router.patch("/:id/status", requireAuth, requireRole("manager", "admin", "staff", "kitchen"), updateOrderStatus);
router.patch(
  "/:id/items/:menuItemId",
  requireAuth,
  requireRole("manager", "admin", "staff", "kitchen"),
  updateOrderItemStatus
);
router.post("/:id/bill", requireAuth, requireRole("manager", "admin", "staff"), billOrder);

module.exports = router;
