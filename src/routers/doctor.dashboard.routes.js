const express = require("express");

const auth = require("../middlewares/auth.middleware");
const role = require("../middlewares/role.middleware");
const {
  doctorsDashboardController,
} = require("../controllers/doctor.dashboard.controller");

const doctorsDashboardRouter = express.Router();

doctorsDashboardRouter.get(
  "/",
  auth,
  role("doctor"),
  doctorsDashboardController
);

module.exports = doctorsDashboardRouter;
