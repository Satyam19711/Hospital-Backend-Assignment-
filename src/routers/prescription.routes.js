const express = require("express");
const {
  createPrescriptionController,
  doctorPrescriptionController,
  patientPrescriptionController,
} = require("../controllers/prescription.controller");

const auth = require("../middlewares/auth.middleware");
const role = require("../middlewares/role.middleware");

const prescriptionRouter = express.Router();

prescriptionRouter.post(
  "/create",
  auth,
  role("doctor"),
  createPrescriptionController
);

prescriptionRouter.get(
  "/doctor",
  auth,
  role("doctor"),
  doctorPrescriptionController
);

prescriptionRouter.get(
  "/patient",
  auth,
  role("patient"),
  patientPrescriptionController
);

module.exports = prescriptionRouter;
