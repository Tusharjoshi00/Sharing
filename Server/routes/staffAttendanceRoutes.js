// routes/staffAttendanceRoutes.js
const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { verifySchoolAdmin, verifySchoolAccess } = require('../middleware/rbac');
const {
  markStaffAttendance,
  getStaffAttendanceByDate,
  getStaffAttendanceHistory
} = require('../controllers/staffAttendanceController');

// ✅ Protected Routes - Require authentication and school admin role

// Mark / Update attendance (bulk) - Only School Admin or Master
router.post('/mark', authMiddleware, verifySchoolAdmin, verifySchoolAccess, markStaffAttendance);

// Get attendance of all staff for a specific date
router.get('/by-date', authMiddleware, verifySchoolAdmin, getStaffAttendanceByDate);

// Optional: Get attendance history of single staff
router.get('/history/:staffId', authMiddleware, verifySchoolAdmin, getStaffAttendanceHistory);

module.exports = router;