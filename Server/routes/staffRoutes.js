// routes/staffRoutes.js
const express = require('express');
const router = express.Router();
const staffController = require('../controllers/staffController');

router.post('/create', staffController.createStaff);
router.get('/all', staffController.getStaff);
router.get('/teachers', staffController.getTeachers);
router.post('/send-credentials', staffController.sendCredentials);
router.patch('/reset-password', staffController.resetStaffPassword);
router.put('/update/:id', staffController.updateStaff);
router.patch("/status/:id", staffController.inactiveStaff);



module.exports = router;