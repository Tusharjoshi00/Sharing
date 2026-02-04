// routes/schoolinfoRoutes.js
const express = require('express');
const router = express.Router();
const uploadImage = require('../middleware/multerImage'); 
const { createSchoolinfo, getSchoolinfo } = require('../controllers/schoolinfoController');

// const uploadImage = upload.fields([
//   { name: 'schoolLogo', maxCount: 1 },
//   { name: 'tcHeaderLogo', maxCount: 1 }
// ]);

// GET school information by schoolId
router.get('/', getSchoolinfo);

// POST create new school info
router.post('/create', uploadImage.fields([
  { name: 'schoolLogo', maxCount: 1 },
  { name: 'tcHeaderLogo', maxCount: 1 }
]), createSchoolinfo);

module.exports = router;