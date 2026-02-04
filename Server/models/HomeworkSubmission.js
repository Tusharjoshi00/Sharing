const mongoose = require('mongoose');

const homeworkSubmissionSchema = new mongoose.Schema({
    homeworkId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Homework',
        required: true
    },
    studentId: {
        type: String, // Admission Number
        required: true
    },
    studentName: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['Submitted', 'Late', 'Pending', 'Graded'],
        default: 'Submitted'
    },
    attachments: [{
        type: String // File paths
    }],
    studentNote: {
        type: String
    },
    grade: {
        type: String
    },
    feedback: {
        type: String
    },
    submittedAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('HomeworkSubmission', homeworkSubmissionSchema);
