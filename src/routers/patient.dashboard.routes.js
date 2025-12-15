const express = require("express");

const auth = require("../middlewares/auth.middleware");
const role = require("../middlewares/role.middleware");
const {
  patientDashboardController,
} = require("../controllers/patient.dashboard.controller");

const patientDashboardRoutes = express.Router();

patientDashboardRoutes.get(
  "/",
  auth,
  role("patient"),
  patientDashboardController
);

module.exports = patientDashboardRoutes;
