// examRoutes.js  (sirf yeh portion change karo)

const express = require('express');
const router = express.Router();

const {
  createExam,
  getAllExams,
  getExamById,
  getExamsBySemester,
  updateExam,
  deleteExam,
  toggleExamStatus,
  declareResult,
  getExamsFiltered,
  updateSubExam
} = require('../controllers/examController');

const { getExamMarksByStudentId } = require('../controllers/performanceController');

const {
  createExamSettings,
  getExamSettings,
  updateExamSettings,
  deleteExamSettings
} = require('../controllers/examSettingController');

const auth = require('../middleware/auth');
const { verifyRole } = require('../middleware/rbac');


// Specific routes PEHLE
router.get('/filter', getExamsFiltered);               

// Phir baaki parametric routes
router.post('/', createExam);
router.get('/', getAllExams);

router.get('/:id', getExamById);                        
router.put('/:id', updateExam);
router.delete('/:id', deleteExam);
router.patch('/:id/toggle-status', toggleExamStatus);
router.patch('/:id/declare-result', declareResult);

router.get('/semester/list', getExamsBySemester);
router.put('/:examId/subexam/:subExamId', updateSubExam);

// Performance routes
router.get('/exam-marks/:studentId', getExamMarksByStudentId);

module.exports = router;
