const User = require("../models/user.model");
const Booking = require("../models/booking.model");
const Consultation = require("../models/consultation.model");
const Prescription = require("../models/prescription.model");

exports.adminDashboardController = async (req, res) => {
  try {
    // Admin Profile
    const adminId = req.user.userId;
    const adminProfile = await User.findById(adminId).select(
      "name email role phone"
    );

    const doctors = await User.find({ role: "doctor" }).select(
      "name email specialization experience age phone"
    );

    const patients = await User.find({ role: "patient" }).select(
      "name age email phone"
    );

    // All bookings
    const bookings = await Booking.find()
      .populate("patientId", "name")
      .populate("doctorId", "name")
      .populate("slotId");

    const consultations = await Consultation.find()
      .populate("doctorId", "name specialization")
      .populate("patientId", "name age")
      .populate("slotId");

    const prescriptions = await Prescription.find()
      .populate("doctorId", "name")
      .populate("patientId", "name")
      .populate("consultationId");

    // Today date
    const today = new Date().toISOString().slice(0, 10);

    const todaysBookings = bookings.filter((b) => b.slotId?.date === today);

    const stats = {
      totalDoctors: doctors.length,
      totalPatients: patients.length,
      totalBookings: bookings.length,
      totalConsultations: consultations.length,
      totalPrescriptions: prescriptions.length,
      todaysBookings: todaysBookings.length,
    };

    return res.json({
      adminProfile,
      stats,
      doctors,
      patients,
      bookings,
      consultations,
      prescriptions,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};
