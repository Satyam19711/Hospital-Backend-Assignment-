const bcrypt = require("bcrypt");
const { generateUserId } = require("../utils/generateIds");
const User = require("../models/user.model");
const { createAuditLog } = require("../utils/auditLogger");
const { sendNotification } = require("../utils/notify");

exports.createDoctorController = async (req, res) => {
  try {
    const {
      name,
      age,
      email,
      phone,
      specialization,
      experience,
      fees,
      password,
      securityQuestion,
      securityAnswer,
    } = req.body;

    const existing = await User.findOne({ email });

    if (existing)
      return res.status(400).json({ message: "Doctor already exists" });

    const uniqueId = generateUserId("doctor");

    const tempPassword = password || Math.random().toString(36).slice(-8);

    const passwordHash = await bcrypt.hash(tempPassword, 10);

    const securityAnswerHash = await bcrypt.hash(securityAnswer, 10);

    const doctor = await User.create({
      name,
      age,
      email,
      phone,
      role: "doctor",
      uniqueId,
      passwordHash,
      mustChangePassword: true,
      securityQuestion,
      securityAnswerHash,
      specialization,
      experience,
      fees,
    });

    createAuditLog(
      req.user,
      "doctor_created",
      `Admin added doctor ${doctor._id}`
    );

    sendNotification(
      doctor._id,
      "Account Created",
      "Admin created your doctor account. Please change your password.",
      "system"
    );

    return res.status(201).json({
      message: "Doctor created successfully",
      doctorId: uniqueId,
      tempPassword,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
