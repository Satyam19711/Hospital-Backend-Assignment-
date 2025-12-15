const Notification = require("../models/notification.model");
const mongoose = require("mongoose");

exports.sendNotification = async (userId, title, message, type = "system") => {
  try {
    // Convert string → ObjectId
    const validUserId = new mongoose.Types.ObjectId(userId);

    await Notification.create({
      userId: validUserId,
      title,
      message,
      type,
      isRead: false,
    });
  } catch (err) {
    console.error("Notification error:", err.message);
  }
};
