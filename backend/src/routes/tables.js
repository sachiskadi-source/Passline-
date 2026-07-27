const router = require("express").Router();
const { listTables, createTable, updateTableStatus, deleteTable } = require("../controllers/tableController");
const { requireAuth, requireRole } = require("../middleware/auth");

router.get("/", requireAuth, listTables);
router.post("/", requireAuth, requireRole("manager", "admin"), createTable);
router.patch("/:id/status", requireAuth, requireRole("manager", "admin", "staff"), updateTableStatus);
router.delete("/:id", requireAuth, requireRole("manager", "admin"), deleteTable);

module.exports = router;
