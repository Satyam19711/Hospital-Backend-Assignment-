const Consultation = require("../models/consultation.model");
const Booking = require("../models/booking.model");
const { createAuditLog } = require("../utils/auditLogger");
const { sendNotification } = require("../utils/notify");

// -------------------------------
// Doctor completes a consultation
// -------------------------------
exports.completeConsultationController = async (req, res) => {
  try {
    const doctorId = req.user.userId; // Correct doctor ID from token
    const { bookingId, symptoms, diagnosis, notes, followUpDate } = req.body;

    // Validate required fields
    if (!bookingId || !symptoms) {
      return res
        .status(400)
        .json({ message: "bookingId and symptoms are required" });
    }

    // Check booking exists
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Ensure doctor is owner of this booking
    if (booking.doctorId.toString() !== doctorId.toString()) {
      return res.status(403).json({ message: "Not allowed (doctor mismatch)" });
    }

    const patientId = booking.patientId;

    // Create consultation record
    const consultation = await Consultation.create({
      bookingId,
      doctorId,
      patientId,
      slotId: booking.slotId,
      symptoms,
      diagnosis,
      notes,
      followUpDate: followUpDate || null,
    });

    // Update booking status
    booking.status = "completed";
    await booking.save();

    // Create audit log
    createAuditLog(
      req.user,
      "consultation_completed",
      `Completed consultation for booking ${bookingId}`
    );

    // Send notification to patient
    sendNotification(
      patientId,
      "Consultation Completed",
      "Your consultation has been completed. Check your prescription.",
      "consultation"
    );

    return res.status(201).json({
      message: "Consultation completed",
      consultation,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// -------------------------------
// Doctor sees all consultations
// -------------------------------
exports.doctorConsultationsController = async (req, res) => {
  try {
    const doctorId = req.user.userId;

    const consultations = await Consultation.find({ doctorId })
      .populate("patientId", "name age email phone")
      .populate("slotId")
      .populate("bookingId");

    return res.json(consultations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// -------------------------------
// Patient sees own consultation history
// -------------------------------
exports.patientConsultationsController = async (req, res) => {
  try {
    const patientId = req.user.userId;

    const consultations = await Consultation.find({ patientId })
      .populate("doctorId", "name specialization")
      .populate("slotId")
      .populate("bookingId");

    return res.json(consultations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
