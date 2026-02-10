const mongoose = require('mongoose');

const examSchema = new mongoose.Schema({
  schoolId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'School',
    required: true
  },
  className: {
    type: String,
    required: true
  },
  section: {
    type: String,
    required: true
  },
  semesterName: {
    type: String,
    required: true
  },
  examName: {
    type: String,
    required: false
  },
  examType: {
    type: String,
    enum: ['Periodic Test', 'Half-Yearly', 'Annual', 'Pre-Board', 'Board', 'Unit Test', 'Mid-Term', 'Final'],
    required: false
  },
  areaType: {
    type: String,
    enum: ['Scholastic', 'Co-Scholastic', 'Other Subjects', 'Additional Subjects'],
    required: true
  },
  includeInMarksheet: {
    type: Boolean,
    default: true
  },
  includeInResult: {
    type: Boolean,
    default: true
  },
  hasSubExams: {
    type: Boolean,
    default: false
  },
  subExams: [{
    name: String,
    maxMarks: Number,
    passingMarks: Number
  }],
  startDate: {
    type: Date
  },
  endDate: {
    type: Date
  },
  totalMarks: {
    type: Number,
    default: 100
  },
  passingMarks: {
    type: Number,
    default: 33
  },
  evaluationType: {
    type: String,
    enum: ['Marks', 'Grade'],
    default: 'Marks'
  },
  weightage: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  isActive: {
    type: Boolean,
    default: true
  },
  resultDeclared: {
    type: Boolean,
    default: false
  },
  description: {
    type: String
  },
  academicYear: {
    type: String,
    default: () => {
      const now = new Date();
      const year = now.getFullYear();
      return `${year}-${year + 1}`;
    }
  }
}, {
  timestamps: true
});

// Index for unique exams per school/class/section/semester/exam name
examSchema.index({
  schoolId: 1,
  className: 1,
  section: 1,
  semesterName: 1,
  examName: 1,
  academicYear: 1
}, { unique: true });

module.exports = mongoose.model('Exam', examSchema);