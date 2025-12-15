const slotModel = require("../models/slot.model");
const { createAuditLog } = require("../utils/auditLogger");

exports.createSlotController = async (req, res) => {
  try {
    const { date, startTime, endTime } = req.body;

    const doctorId = req.user.userId;

    const slot = await slotModel.create({
      doctorId,
      date,
      startTime,
      endTime,
    });

    createAuditLog(
      req.user,
      "slot_created",
      `Created slot on ${date} from ${startTime} to ${endTime}`
    );

    return res.status(201).json({
      message: "Slot created successfully",
      slot,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getDoctorSlots = async (req, res) => {
  try {
    const doctorId = req.user.userId;

    const slots = await slotModel.find({ doctorId });

    return res.json(slots);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getAvailableSlotsForPatients = async (req, res) => {
  try {
    const { doctorId } = req.params;

    const slots = await slotModel.find({
      doctorId,
      isBooked: false,
    });
    return res.json(slots);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
