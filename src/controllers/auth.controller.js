const User = require("../models/user.model");
const { generateUserId } = require("../utils/generateIds");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

exports.signupController = async (req, res) => {
  try {
    const {
      name,
      age,
      email,
      phone,
      password,
      securityQuestion,
      securityAnswer,
    } = req.body;
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: "User already exists" });
    }

    const uniqueId = generateUserId("patient");

    const passwordHash = await bcrypt.hash(password, 10);
    const securityAnswerHash = await bcrypt.hash(securityAnswer, 10);

    const user = await User.create({
      name,
      age,
      email,
      phone,
      role: "patient",
      uniqueId,
      passwordHash,
      securityQuestion,
      securityAnswerHash,
    });

    return res.status(201).json({
      message: "Patient registered successfully",
      uniqueId: user.uniqueId,
    });
  } catch (error) {
    res.status(500).json({ err: error.message });
  }
};

exports.loginController = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user)
      return res.status(400).json({ message: "Invalid email or password" });

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch)
      return res.status(400).json({ message: "Invalid email or password" });

    if (user.isBlocked)
      return res.status(403).json({ message: "Account is blocked" });

    const token = jwt.sign(
      {
        userId: user._id,
        role: user.role,
        uniqueId: user.uniqueId,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.TOKEN_EXPIRY || "2h",
      }
    );

    return res.json({
      message: "Login successful",
      token,
      user: {
        name: user.name,
        email: user.email,
        role: user.role,
        uniqueId: user.uniqueId,
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.forgotPasswordController = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "User not found" });

    return res.json({
      securityQuestion: user.securityQuestion,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.verifySecurityAnswerController = async (req, res) => {
  try {
    const { email, answer } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "User not found" });

    const isCorrect = await bcrypt.compare(answer, user.securityAnswerHash);
    if (!isCorrect)
      return res.status(400).json({ message: "Incorrect answer" });

    return res.json({
      message: "Answer verified. You can reset password now.",
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.resetPasswordController = async (req, res) => {
  try {
    // accept both newPassword and password to be resilient
    const { email, newPassword, password } = req.body;
    const plainPassword = newPassword || password;

    if (!email || !plainPassword) {
      return res.status(400).json({
        message: "email and newPassword are required in request body",
      });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const saltRounds = parseInt(process.env.BCRYPT_SALT || "10", 10);
    const hashed = await bcrypt.hash(plainPassword, saltRounds);

    user.passwordHash = hashed;
    user.mustChangePassword = false; // optional business logic
    await user.save();

    // optional: write audit log
    if (typeof createAuditLog === "function") {
      createAuditLog(
        { userId: user._id, role: user.role, uniqueId: user.uniqueId },
        "password_reset",
        `Password reset for user ${user._id}`
      ).catch(() => {});
    }

    return res.json({ message: "Password reset successful" });
  } catch (err) {
    console.error("resetPasswordController error:", err);
    return res.status(500).json({ error: err.message || "Server error" });
  }
};
