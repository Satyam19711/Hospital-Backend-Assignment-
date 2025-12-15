const express = require("express");
const {
  createPaymentController,
} = require("../controllers/payment.controller");
const auth = require("../middlewares/auth.middleware");
const paymentRoutes = express.Router();

paymentRoutes.post("/pay", auth, createPaymentController);

module.exports = paymentRoutes;
