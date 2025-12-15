const express = require("express");
const authMiddleware = require("../middlewares/auth.middleware");
const roleMiddleware = require("../middlewares/role.middleware");
const {
  createSlotController,
  getDoctorSlots,
  getAvailableSlotsForPatients,
} = require("../controllers/slot.controller");

const slotRouter = express.Router();

slotRouter.post(
  "/create",
  authMiddleware,
  roleMiddleware("doctor"),
  createSlotController
);

slotRouter.get(
  "/my-slots",
  authMiddleware,
  roleMiddleware("doctor"),
  getDoctorSlots
);

slotRouter.get("/available/:doctorId", getAvailableSlotsForPatients);

module.exports = slotRouter;
