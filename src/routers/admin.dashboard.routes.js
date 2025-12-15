const express = require("express");
const {
  adminDashboardController,
} = require("../controllers/admin.dashboard.controller");
const auth = require("../middlewares/auth.middleware");
const role = require("../middlewares/role.middleware");

const adminDashboardRouter = express.Router();

adminDashboardRouter.get("/", auth, role("admin"), adminDashboardController);

module.exports = adminDashboardRouter;
