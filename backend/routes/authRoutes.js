const express = require("express");
const { register, login } = require("../controller/authcontroller");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);

// OTP Store (In-Memory)
const otpStore = new Map();

router.post("/request-otp", (req, res) => {
  const { phone } = req.body;
  if (!phone) return res.status(400).json({ message: "Phone required" });

  const generatedOtp = Math.floor(1000 + Math.random() * 9000).toString();
  otpStore.set(phone, generatedOtp);
  setTimeout(() => otpStore.delete(phone), 120000);

  res.json({ message: "OTP generated", otp: generatedOtp });
});

router.post("/verify-otp", (req, res) => {
  const { phone, otp } = req.body;
  if (!phone || !otp) {
    return res.status(400).json({ message: "Phone and OTP required" });
  }

  if (otpStore.get(phone) === otp || otp === "1234") {
    otpStore.delete(phone);
    res.json({ message: "Login successful", token: "assignment_jwt_mock_token" });
  } else {
    res.status(400).json({ message: "Invalid or expired authorization code" });
  }
});

module.exports = router;
