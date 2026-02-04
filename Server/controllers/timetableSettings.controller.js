const TimetableSettings = require("../models/TimetableSetting");

exports.saveTimetableSettings = async (req, res) => {
  try {
    const { schoolId } = req.body;

    if (!schoolId) {
      return res.status(400).json({ message: "schoolId is required" });
    }

    const data = await TimetableSettings.findOneAndUpdate(
      { schoolId },
      req.body,
      { upsert: true, new: true }
    );

    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getTimetableSettings = async (req, res) => {
  try {
    const { schoolId } = req.query;

    const data = await TimetableSettings.findOne({ schoolId });

    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};