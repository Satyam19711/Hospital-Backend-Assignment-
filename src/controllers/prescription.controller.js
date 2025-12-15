const Prescription = require("../models/prescription.model");
const Consultation = require("../models/consultation.model");
const { createAuditLog } = require("../utils/auditLogger");
const { sendNotification } = require("../utils/notify");

// --------------------------------------------------------
// Doctor creates a prescription
// --------------------------------------------------------
exports.createPrescriptionController = async (req, res) => {
  try {
    const doctorId = req.user.userId;
    const { consultationId, medicines, notes, nextVisit } = req.body;

    // Validate required fields
    if (!consultationId || !medicines || medicines.length === 0) {
      return res
        .status(400)
        .json({ message: "consultationId and medicines are required" });
    }

    // Fetch consultation
    const consultation = await Consultation.findById(consultationId);
    if (!consultation) {
      return res.status(404).json({ message: "Consultation not found" });
    }

    // Doctor mismatch check
    if (consultation.doctorId.toString() !== doctorId.toString()) {
      return res.status(403).json({ message: "Not allowed" });
    }

    const patientId = consultation.patientId; // FIXED

    // Create prescription
    const prescription = await Prescription.create({
      consultationId,
      doctorId,
      patientId,
      medicines,
      notes,
      nextVisit,
    });

    // Attach prescription to consultation
    consultation.prescriptionId = prescription._id;
    await consultation.save();

    // Audit log
    createAuditLog(
      req.user,
      "prescription_created",
      `Prescription created for consultation ${consultationId}`
    );

    // Notification to patient
    sendNotification(
      patientId,
      "Prescription Added",
      "Your doctor has uploaded a new prescription.",
      "prescription"
    );

    return res.status(201).json({
      message: "Prescription created successfully",
      prescription,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

// --------------------------------------------------------
// Patient views all their prescriptions
// --------------------------------------------------------
exports.patientPrescriptionController = async (req, res) => {
  try {
    const patientId = req.user.userId;

    const prescriptions = await Prescription.find({ patientId })
      .populate("doctorId", "name specialization")
      .populate("consultationId");

    return res.json(prescriptions);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

// --------------------------------------------------------
// Doctor views prescriptions they created
// --------------------------------------------------------
exports.doctorPrescriptionController = async (req, res) => {
  try {
    const doctorId = req.user.userId;

    const prescriptions = await Prescription.find({ doctorId })
      .populate("patientId", "name age email phone")
      .populate("consultationId");

    return res.json(prescriptions);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};
