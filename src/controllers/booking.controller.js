const Booking = require("../models/booking.model");
const Slot = require("../models/slot.model");
const User = require("../models/user.model");
const { createAuditLog } = require("../utils/auditLogger");
const { sendNotification } = require("../utils/notify");

exports.bookSlotController = async (req, res) => {
  try {
    const { slotId, reason } = req.body;
    const patientId = req.user.userId;

    const slot = await Slot.findById(slotId);
    if (!slot) return res.status(404).json({ message: "Slot not found" });

    if (slot.isBooked === true) {
      return res.status(400).json({ message: "This slot is already booked" });
    }

    const doctor = await User.findById(slot.doctorId).select("name");

    const booking = await Booking.create({
      patientId,
      doctorId: slot.doctorId,
      slotId,
      reason,
      status: "booked",
    });

    slot.isBooked = true;
    slot.patientId = patientId;
    await slot.save();

    createAuditLog(
      req.user,
      "booking_created",
      `Booked slot ${slotId} with doctor ${slot.doctorId}`
    );

    sendNotification(
      patientId,
      "Booking Confirmed",
      `Your booking with Dr ${doctor.name} is confirmed.`,
      "booking"
    );

    sendNotification(
      slot.doctorId,
      "New Appointment",
      `A new patient booked your ${slot.startTime} slot.`,
      "booking"
    );

    return res.status(201).json({
      message: "Slot booked successfully",
      booking,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.doctorBookingsController = async (req, res) => {
  try {
    const doctorId = req.user.userId;

    const bookings = await Booking.find({ doctorId })
      .populate("patientId", "name age email phone")
      .populate("slotId");

    return res.json(bookings);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.myBookingsController = async (req, res) => {
  try {
    const patientId = req.user.userId;

    const bookings = await Booking.find({ patientId })
      .populate("doctorId", "name specialization")
      .populate("slotId");

    return res.json(bookings);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};
