const User = require("../models/user.model");

exports.searchDoctorsController = async (req, res) => {
  try {
    const { name, specialization, minFees, maxFees, minExp, maxExp } =
      req.query;

    let filter = { role: "doctor" };

    // Search by name
    if (name) {
      filter.name = { $regex: name, $options: "i" };
    }

    // Search by specialization
    if (specialization) {
      filter.specialization = { $regex: specialization, $options: "i" };
    }

    // Fee range filter
    if (minFees || maxFees) {
      filter.fees = {};
      if (minFees) filter.fees.$gte = Number(minFees);
      if (maxFees) filter.fees.$lte = Number(maxFees);
    }

    // Experience range filter
    if (minExp || maxExp) {
      filter.experience = {};
      if (minExp) filter.experience.$gte = Number(minExp);
      if (maxExp) filter.experience.$lte = Number(maxExp);
    }

    const doctors = await User.find(filter).select(
      "name specialization experience fees age gender"
    );

    return res.json(doctors);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};
