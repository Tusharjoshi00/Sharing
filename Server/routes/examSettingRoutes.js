const express = require('express');
const router = express.Router();

const {
  createExamSettings,
  getExamSettings,
  updateExamSettings,
  deleteExamSettings
} = require('../controllers/examSettingController');

// CREATE new exam settings (supports single or multiple classes)
// POST /api/exam-settings
// Body mein classNames array bhejna hoga: ["All"] ya ["1st", "2nd", "Nursery"]
router.post('/', createExamSettings);

// GET settings for a class (single class ya "All" fallback)
// GET /api/exam-settings/1st?schoolId=64f...abc
router.get('/', getExamSettings);

// PUT /api/exam-settings/1st
router.put('/:className', updateExamSettings);

// DELETE /api/exam-settings/1st?schoolId=64f...abc
router.delete('/:className', deleteExamSettings);

module.exports = router;