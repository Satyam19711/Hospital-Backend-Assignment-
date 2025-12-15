const jwt = require("jsonwebtoken");

module.exports = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({ message: "No token provided" });
    }

    const token = authHeader.split(" ")[1];
    if (!token) {
      return res.status(401).json({ message: "Invalid authorization format" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // ✔ your token ONLY has userId → so use that
    req.user = {
      userId: decoded.userId,
      role: decoded.role,
      uniqueId: decoded.uniqueId,
    };

    if (!req.user.userId) {
      return res
        .status(401)
        .json({ message: "Invalid token payload (missing userId)" });
    }

    next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};
