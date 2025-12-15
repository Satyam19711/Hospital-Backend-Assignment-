const express = require("express");
const AuditLog = require("../models/audit.model");
const auth = require("../middlewares/auth.middleware");
const role = require("../middlewares/role.middleware");

const auditRoutes = express.Router();

// admin-only: view all logs
auditRoutes.get("/", auth, role("admin"), async (req, res) => {
  try {
    const logs = await AuditLog.find()
      .populate("actorId", "name email role")
      .sort({ createdAt: -1 });

    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// filter by action
auditRoutes.get("/filter", auth, role("admin"), async (req, res) => {
  try {
    const { action, role: actorRole } = req.query;

    let filter = {};
    if (action) filter.action = action;
    if (actorRole) filter.actorRole = actorRole;

    const logs = await AuditLog.find(filter)
      .populate("actorId", "name email role")
      .sort({ createdAt: -1 });

    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = auditRoutes;
