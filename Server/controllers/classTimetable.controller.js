const ClassTimetable = require("../models/ClassTimetable");

exports.saveClassTimetable = async (req, res) => {
  try {
    const { schoolId, classId, section } = req.body;

    if (!schoolId || !classId || !section) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const data = await ClassTimetable.findOneAndUpdate(
      { schoolId, classId, section },
      req.body,
      { upsert: true, new: true }
    );

    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getClassTimetable = async (req, res) => {
  try {
    const { schoolId, classId, section } = req.query;

    const data = await ClassTimetable.findOne({
      schoolId,
      classId,
      section
    });

    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};