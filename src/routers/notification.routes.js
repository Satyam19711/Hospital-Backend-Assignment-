const express = require("express");
const Notification = require("../models/notification.model");
const auth = require("../middlewares/auth.middleware");

const notificationRoutes = express.Router();

// Get my notifications
notificationRoutes.get("/", auth, async (req, res) => {
  try {
    const list = await Notification.find({ userId: req.user.userId }).sort({
      createdAt: -1,
    });

    res.json(list);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Mark as read
notificationRoutes.put("/mark-read/:id", auth, async (req, res) => {
  try {
    await Notification.findByIdAndUpdate(req.params.id, { isRead: true });

    res.json({ message: "Notification marked as read" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = notificationRoutes;
