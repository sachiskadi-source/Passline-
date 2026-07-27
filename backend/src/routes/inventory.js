const router = require("express").Router();
const {
  listInventory,
  createInventoryItem,
  updateInventoryItem,
  restockItem,
  deleteInventoryItem,
} = require("../controllers/inventoryController");
const { requireAuth, requireRole } = require("../middleware/auth");

router.use(requireAuth, requireRole("manager", "admin", "kitchen"));
router.get("/", listInventory);
router.post("/", createInventoryItem);
router.put("/:id", updateInventoryItem);
router.post("/:id/restock", restockItem);
router.delete("/:id", deleteInventoryItem);

module.exports = router;
