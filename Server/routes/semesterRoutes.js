// semesterRoutes.js
const express = require('express');
const router = express.Router();

// ── Fix: Import ALL four functions you actually use ───────────────────────────
const {
  createSemester,
  getAllSemesters,
  updateSemester,     // ← must be imported
  deleteSemester      // ← must be imported
} = require('../controllers/semesterController');

const auth = require('../middleware/auth');
const { verifyRole } = require('../middleware/rbac');

// All routes are protected
router.use(auth);

// List all semesters + Create new semester
router.route('/')
  .post(verifyRole(['SCHOOL', 'SUPERADMIN']), createSemester)
  .get(verifyRole(['SCHOOL', 'SUPERADMIN', 'Class Teacher', 'Subject Teacher']), getAllSemesters);

// Update + Delete a single semester by ID
router.route('/:id')
  .put(verifyRole(['SCHOOL', 'SUPERADMIN']), updateSemester)
  .delete(verifyRole(['SCHOOL', 'SUPERADMIN']), deleteSemester);

module.exports = router;