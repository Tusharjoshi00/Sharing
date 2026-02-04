const express = require('express');
const router = express.Router();
const upload = require('../middleware/multer');
const auth = require('../middleware/auth');
const {
  addStudent,
  updateStudent,
  getAllStudents,
  getStudentByAdmission,
  transferStudent,
  updateRollNumber,
  getRollMgmtStudents,
  bulkUpdateRollNumbers,
  toggleRollLock,
  deleteDocument,
  getStudentsByClassSection,
  getStudentById,
  uploadStudentDocuments
} = require('../controllers/studentDetailController');

// Apply Auth Middleware to all routes
router.use(auth);

/* ================= CREATE STUDENT ================= */
router.post(
  '/',
  upload.fields([
    { name: 'studentPhoto', maxCount: 1 },
    { name: 'fatherPhoto', maxCount: 1 },
    { name: 'motherPhoto', maxCount: 1 },
    { name: 'guardianPhoto', maxCount: 1 },
    { name: 'documents', maxCount: 10 },
    { name: 'tcFile', maxCount: 1 },
    { name: 'marksheetFile', maxCount: 1 },
    { name: 'doc_aadhaar', maxCount: 1 },
    { name: 'doc_tc', maxCount: 1 },
    { name: 'doc_birthCertificate', maxCount: 1 },
    { name: 'doc_marksheet', maxCount: 1 },
    { name: 'doc_photos', maxCount: 1 },
    { name: 'doc_incomeCertificate', maxCount: 1 },
    { name: 'doc_casteCertificate', maxCount: 1 },
    { name: 'doc_medicalCertificate', maxCount: 1 },
  ]),
  addStudent
);

/* ================= UPLOAD DOCUMENTS ================= */
router.post(
  '/:id/documents',
  upload.fields([
    { name: 'documents', maxCount: 10 }
  ]),
  uploadStudentDocuments
);

/* ================= UPDATE STUDENT ================= */
router.put(
  '/:id',
  upload.fields([
    { name: 'studentPhoto', maxCount: 1 },
    { name: 'fatherPhoto', maxCount: 1 },
    { name: 'motherPhoto', maxCount: 1 },
    { name: 'guardianPhoto', maxCount: 1 },
    { name: 'documents', maxCount: 10 },
    { name: 'tcFile', maxCount: 1 },
    { name: 'marksheetFile', maxCount: 1 },
    { name: 'doc_aadhaar', maxCount: 1 },
    { name: 'doc_tc', maxCount: 1 },
    { name: 'doc_birthCertificate', maxCount: 1 },
    { name: 'doc_marksheet', maxCount: 1 },
    { name: 'doc_photos', maxCount: 1 },
    { name: 'doc_incomeCertificate', maxCount: 1 },
    { name: 'doc_casteCertificate', maxCount: 1 },
    { name: 'doc_medicalCertificate', maxCount: 1 },
  ]),
  updateStudent
);

/* ================= LIST ALL STUDENTS ================= */
router.get('/', getAllStudents);

/* ================= GET BY ADMISSION NO ================= */
router.get('/by-admission', getStudentByAdmission);

/* ================= TRANSFER ================= */
router.post('/transfer', transferStudent);

/* ================= UPDATE ROLL ================= */
router.post('/update-roll', updateRollNumber);

/* ================= ROLL NUMBER MANAGEMENT ================= */
router.get('/roll-mgmt', getRollMgmtStudents);
router.post('/bulk-update-roll', bulkUpdateRollNumbers);
router.post('/toggle-roll-lock', toggleRollLock);

/* ================= DELETE DOCUMENT ================= */
router.delete('/:studentId/documents/:documentIndex', deleteDocument);

/* ================= GET STUDENTS BY CLASS & SECTION ================= */
router.get('/by-class-section', getStudentsByClassSection);

/* ================= GET SINGLE STUDENT (LAST) ================= */
router.get('/:id', getStudentById);

module.exports = router;
