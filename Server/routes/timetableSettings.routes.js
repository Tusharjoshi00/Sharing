const express = require("express");
const router = express.Router();
const {
  saveTimetableSettings,
  getTimetableSettings
} = require("../controllers/timetableSettings.controller");

// Save / Update timetable settings (School-wise)
router.post("/save", saveTimetableSettings);

// Get timetable settings by school
router.get("/get", getTimetableSettings);

module.exports = router;