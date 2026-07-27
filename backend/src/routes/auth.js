const router = require("express").Router();
const { signup, verifyOtp, resendOtp, login, googleLogin, me } = require("../controllers/authController");
const { requireAuth } = require("../middleware/auth");

router.post("/signup", signup);
router.post("/verify-otp", verifyOtp);
router.post("/resend-otp", resendOtp);
router.post("/login", login);
router.post("/google", googleLogin);
router.get("/me", requireAuth, me);

module.exports = router;
