const express = require("express");
const {
  signupController,
  loginController,
  forgotPasswordController,
  verifySecurityAnswerController,
  resetPasswordController,
} = require("../controllers/auth.controller");

const router = express.Router();

router.post("/signup", signupController);
router.post("/login", loginController);

router.post("/forgot-password", forgotPasswordController);
router.post("/verify-security-answer", verifySecurityAnswerController);
router.post("/reset-password", resetPasswordController);

module.exports = router;
