const router = require("express").Router();
const { salesSummary, operationsSummary, customersSummary } = require("../controllers/analyticsController");
const { requireAuth, requireRole } = require("../middleware/auth");

router.use(requireAuth, requireRole("manager", "admin"));
router.get("/sales", salesSummary);
router.get("/operations", operationsSummary);
router.get("/customers", customersSummary);

module.exports = router;
