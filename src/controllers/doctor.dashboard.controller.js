const Booking = require("../models/booking.model");
const Consultation = require("../models/consultation.model");
const Prescription = require("../models/prescription.model");
const User = require("../models/user.model");

exports.doctorsDashboardController = async (req, res) => {
  try {
    const doctorId = req.user.userId;

    const doctorProfile = await User.findById(doctorId).select(
      "name age email phone specialization experience fees"
    );

    const todayDate = new Date().toISOString().slice(0, 10);

    // Today's Appointments
    const todaysAppointments = await Booking.find({
      doctorId,
      status: "booked",
    })
      .populate("patientId", "name age phone")
      .populate("slotId");

    // Upcoming Appointments (future slots)
    const upcoming = await Booking.find({
      doctorId,
      status: "booked",
    })
      .populate("patientId", "name age phone")
      .populate("slotId");

    // Completed Consultations
    const consultations = await Consultation.find({ doctorId })
      .populate("patientId", "name age phone")
      .populate("slotId");

    // Prescriptions created by doctor
    const prescriptions = await Prescription.find({ doctorId })
      .populate("patientId", "name")
      .populate("consultationId");

    const stats = {
      totalPatients: new Set(
        consultations
          .filter((c) => c.patientId) // remove null
          .map((c) => c.patientId.toString())
      ).size,

      totalConsultations: consultations.length,
      totalAppointments: todaysAppointments.length + upcoming.length,
      totalPrescriptions: prescriptions.length,
    };

    return res.json({
      doctorProfile,
      stats,
      todaysAppointments,
      upcomingAppointments: upcoming,
      consultations,
      prescriptions,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};
