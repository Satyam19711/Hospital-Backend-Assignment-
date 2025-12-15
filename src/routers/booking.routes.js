const express = require("express");
const {
  bookSlotController,
  doctorBookingsController,
  myBookingsController,
} = require("../controllers/booking.controller");

const auth = require("../middlewares/auth.middleware");
const role = require("../middlewares/role.middleware");

const bookingRouter = express.Router();

bookingRouter.post("/book", auth, role("patient"), bookSlotController);

bookingRouter.get("/doctor", auth, role("doctor"), doctorBookingsController);

bookingRouter.get("/my", auth, role("patient"), myBookingsController);

module.exports = bookingRouter;
