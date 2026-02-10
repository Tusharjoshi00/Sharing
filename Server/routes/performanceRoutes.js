const express = require('express');
const router = express.Router();

// Middleware imports (assuming these exist in your project)
const auth = require('../middleware/auth');
const { verifyRole } = require('../middleware/rbac');

// Controller imports
const {
  getStudentsForPerformance,
  savePerformanceMarks,
  getPerformanceRecords,
  getPerformanceExams,
  getStudentPerformanceSummary,
  togglePublishResults,
  searchPerformanceForDelete,
  deletePerformance,
  bulkDeletePerformance,
  declareStudentResult,
  checkDeclarationStatus,
  checkPerformanceExists
} = require('../controllers/performanceController');

// Apply auth to all routes (recommended)
router.use(auth);

// ─────────────────────────────────────────────────────────────
// Performance Entry & Management Routes
// ─────────────────────────────────────────────────────────────

// Get students list for entering marks (teacher use)
router.get(
  '/students',
  verifyRole(['SCHOOL', 'SUPERADMIN', 'Class Teacher', 'Subject Teacher']),
  getStudentsForPerformance
);

// Get existing performance records for editing/viewing
router.get(
  '/records',
  verifyRole(['SCHOOL', 'SUPERADMIN', 'Class Teacher', 'Subject Teacher']),
  getPerformanceRecords
);

// Get list of exams/subjects for a class/section
router.get(
  '/exams',
  verifyRole(['SCHOOL', 'SUPERADMIN', 'Class Teacher', 'Subject Teacher']),
  getPerformanceExams
);

// Save or update performance marks
router.post(
  '/marks',
  verifyRole(['SCHOOL', 'SUPERADMIN', 'Class Teacher', 'Subject Teacher']),
  savePerformanceMarks
);

// Get student's overall performance summary (dashboard)
router.get(
  '/student/:admissionNo',
  verifyRole(['SCHOOL', 'SUPERADMIN', 'Class Teacher', 'Student', 'Parent']),
  getStudentPerformanceSummary
);

// Publish / unpublish results
router.put(
  '/publish',
  verifyRole(['SCHOOL', 'SUPERADMIN']),
  togglePublishResults
);

// ─────────────────────────────────────────────────────────────
// Delete Exam Performance Routes (protected)
// ─────────────────────────────────────────────────────────────

// Search records/subjects for delete UI
router.get(
  '/delete-search',
  verifyRole(['SCHOOL', 'SUPERADMIN', 'Class Teacher']),
  searchPerformanceForDelete
);

// Delete single performance document (subject + all students' marks)
router.delete(
  '/:id',
  verifyRole(['SCHOOL', 'SUPERADMIN']), // only admins should delete
  deletePerformance
);

// Bulk delete multiple performance documents
router.delete(
  '/bulk-delete',
  verifyRole(['SCHOOL', 'SUPERADMIN']),
  bulkDeletePerformance
);

// NEW ROUTE
router.post(
  '/declare-result',
  verifyRole(['SCHOOL', 'SUPERADMIN', 'Class Teacher']),
  declareStudentResult
);

router.post(
  '/check-declaration-status',
  verifyRole(['SCHOOL', 'SUPERADMIN', 'Class Teacher']),
  checkDeclarationStatus
);

router.post(
  '/check-performance-exists',
  verifyRole(['SCHOOL', 'SUPERADMIN', 'Class Teacher']),
  checkPerformanceExists
);

module.exports = router;


