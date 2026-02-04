const express = require("express");
const router = express.Router();
const { getTeacherSchedule } = require("../controllers/teacherTimetable.controller");

router.get("/get", getTeacherSchedule);

module.exports = router;
