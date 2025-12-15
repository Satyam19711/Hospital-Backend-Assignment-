const AuditLog = require("../models/audit.model");

exports.createAuditLog = async (user, action, description) => {
  try {
    await AuditLog.create({
      actorId: user.userId,
      actorRole: user.role,
      action,
      description,
    });
  } catch (error) {
    console.error("Audit log error:", error.message);
  }
};
