const Payment = require("../models/payment.model");
const Booking = require("../models/booking.model");
const { sendNotification } = require("../utils/notify");
const { createAuditLog } = require("../utils/auditLogger");

exports.createPaymentController = async (req, res) => {
  try {
    const { bookingId } = req.body;
    const patientId = req.user.userId;

    const booking = await Booking.findById(bookingId).populate(
      "doctorId",
      "name fees"
    );

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.patientId.toString() !== patientId) {
      return res.status(403).json({ message: "Not your booking" });
    }

    // Create payment entry
    const payment = await Payment.create({
      bookingId,
      patientId,
      doctorId: booking.doctorId._id,
      amount: booking.doctorId.fees,
      status: "pending",
    });

    // Simulate success
    const transactionId = "TXN_" + Date.now();

    payment.status = "paid";
    payment.transactionId = transactionId;
    await payment.save();

    booking.paymentStatus = "paid";
    booking.paymentId = payment._id;
    await booking.save();

    sendNotification(
      patientId,
      "Payment Successful",
      `Your payment of ₹${booking.doctorId.fees} was successful.`,
      "payment"
    );

    sendNotification(
      booking.doctorId._id,
      "New Paid Appointment",
      `A patient paid ₹${booking.doctorId.fees} for consultation.`,
      "payment"
    );

    createAuditLog(
      req.user,
      "payment_completed",
      `Payment completed for booking ${bookingId}`
    );

    return res.status(200).json({
      message: "Payment successful",
      payment,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
