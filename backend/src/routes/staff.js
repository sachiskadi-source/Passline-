const router = require("express").Router();
const { listStaff, addStaff, updateStaff, removeStaff } = require("../controllers/staffController");
const { requireAuth, requireRole } = require("../middleware/auth");

router.use(requireAuth, requireRole("manager", "admin"));
router.get("/", listStaff);
router.post("/", addStaff);
router.patch("/:id", updateStaff);
router.delete("/:id", removeStaff);

module.exports = router;
