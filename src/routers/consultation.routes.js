const express = require("express");
const {
  completeConsultationController,
  doctorConsultationsController,
  patientConsultationsController,
} = require("../controllers/consultation.controller");

const auth = require("../middlewares/auth.middleware");
const role = require("../middlewares/role.middleware");

const consultationsRouter = express.Router();

consultationsRouter.post(
  "/complete",
  auth,
  role("doctor"),
  completeConsultationController
);

consultationsRouter.get(
  "/doctor",
  auth,
  role("doctor"),
  doctorConsultationsController
);

consultationsRouter.get(
  "/patient",
  auth,
  role("patient"),
  patientConsultationsController
);

module.exports = consultationsRouter;
