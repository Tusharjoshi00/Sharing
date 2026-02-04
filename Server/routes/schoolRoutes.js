// routes/schoolRoutes.js
const express = require('express');
const router = express.Router();
const upload = require('../middleware/multer');

const {
  createSchoolRequest,
  getSchoolsByStatus,
  getPendingSchools,
  approveSchool,
  rejectSchool,
  loginSchool,
  renewSchool,
  resubmitSchool,
  getAllSchools,
  updateSchoolByAdmin,
  createSchoolByAdmin,
  sendCredentialsEmail
} = require('../controllers/schoolController');

const uploadFields = upload.fields([
  { name: 'consentFile', maxCount: 1 },
  { name: 'loginFile', maxCount: 1 }
]);

router.post('/new', uploadFields, createSchoolRequest);
router.post('/renew', uploadFields, renewSchool);
router.patch('/resubmit/:id', uploadFields, resubmitSchool);
router.get('/list', getSchoolsByStatus);
router.get('/pending', getPendingSchools); // For SuperAdmin
router.post('/login', loginSchool);
router.patch('/approve/:id', approveSchool);
router.patch('/reject/:id', rejectSchool);
router.get('/all', getAllSchools);
router.patch('/update-admin/:id', updateSchoolByAdmin);
router.post('/admin-create', uploadFields, createSchoolByAdmin);
router.post('/send-credentials/:id', sendCredentialsEmail);

module.exports = router;