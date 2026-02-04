const express = require('express');
const router = express.Router();
const homeworkController = require('../controllers/homeworkController');
const upload = require('../middleware/multer'); // Using existing multer config

// Assign Homework (Teacher)
router.post('/assign', upload.array('attachments'), homeworkController.createHomework);

// List Homework (Teacher)
router.get('/list', homeworkController.getHomeworkByTeacher);

// Homework Details (Teacher/Student)
router.get('/details/:id', homeworkController.getHomeworkDetails);

// Submit Homework (Student)
router.post('/submit', upload.array('attachments'), homeworkController.submitHomework);

// Grade Submission (Teacher)
router.put('/grade/:submissionId', homeworkController.gradeSubmission);

// Get Homework for Student
router.get('/student', homeworkController.getHomeworkForStudent);

module.exports = router;
