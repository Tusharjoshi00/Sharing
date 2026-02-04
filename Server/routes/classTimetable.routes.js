const express = require("express");
const router = express.Router();
const {
  saveClassTimetable,
  getClassTimetable
} = require("../controllers/classTimetable.controller");

// Save / Update class timetable
router.post("/save", saveClassTimetable);

// Get class timetable
router.get("/get", getClassTimetable);

module.exports = router;