const Booking = require("../models/booking.model");
const Consultation = require("../models/consultation.model");
const Prescription = require("../models/prescription.model");
const User = require("../models/user.model");

exports.patientDashboardController = async (req, res) => {
  try {
    const patientId = req.user.userId;

    const profile = await User.findById(patientId).select(
      "name age email phone"
    );

    // Upcoming appointments
    const upcomingAppointments = await Booking.find({
      patientId,
      status: "booked",
    })
      .populate("doctorId", "name specialization experience")
      .populate("slotId");

    // Consultation history
    const consultations = await Consultation.find({
      patientId,
    })
      .populate("doctorId", "name specialization")
      .populate("slotId");

    // All prescriptions
    const prescriptions = await Prescription.find({
      patientId,
    })
      .populate("doctorId", "name specialization")
      .populate("consultationId");

    // Stats
    const stats = {
      totalAppointments: upcomingAppointments.length + consultations.length,
      totalConsultations: consultations.length,
      totalPrescriptions: prescriptions.length,
      totalDoctorsVisited: new Set(
        consultations.map((c) => c.doctorId.toString())
      ).size,
      lastConsultation:
        consultations.length > 0
          ? consultations[consultations.length - 1].createdAt
          : null,
    };

    return res.json({
      profile,
      stats,
      upcomingAppointments,
      consultations,
      prescriptions,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};
