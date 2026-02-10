// Server/models/Performance.js
const mongoose = require('mongoose');

const performanceSchema = new mongoose.Schema({
  schoolId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'School',
    required: true,
    index: true
  },

  class: {
    type: String,
    required: true,
    trim: true
  },

  section: {
    type: String,
    required: true,
    trim: true
  },

  // ── NEW FIELD ── Term / Semester (e.g. "Term I", "Term II", "Annual")
  term: {
    type: String,
    required: true,
    trim: true,
    lowercase: true, // optional: makes queries case-insensitive (recommended)
    // Uncomment if you want to restrict to specific terms:
    // enum: ['term i', 'term ii', 'annual', 'pre-board', 'mid term']
  },

  examName: {
    type: String,
    required: true,
    trim: true
  },

  subjectArea: {
    type: String,
    required: true,
    trim: true
  },

  subject: {
    type: String,
    required: true,
    trim: true
  },

  academicYear: {
    type: String,
    default: () => {
      const now = new Date();
      const year = now.getFullYear();
      return `${year}-${year + 1}`;
    }
  },

  records: [{
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Studentdetail',
      required: true
    },
    admissionNo: { type: String, required: true },
    rollNo: { type: String },
    studentName: { type: String, required: true },
    marks: { type: mongoose.Schema.Types.Mixed },
    subMarks: { type: Object, default: {} }, // For sub-exam marks: { subExamId: value }
    status: {
      type: String,
      enum: ['MARKS', 'AB', 'ML'],
      default: 'MARKS'
    },
    grade: { type: String },
    remarks: { type: String },

    // ──────────────────────────────
    // NEW FIELDS ADDED HERE
    resultDeclared: {
      type: Boolean,
      default: false
    },
    declaredAt: {
      type: Date
    },
    declaredBy: {
      type: String
    }
    // ──────────────────────────────
  }],

  totalStudents: { type: Number, default: 0 },
  markedBy: { type: String },
  isPublished: { type: Boolean, default: false },
  publishedAt: { type: Date }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Compound index for uniqueness and fast queries (includes term)
performanceSchema.index({
  schoolId: 1,
  class: 1,
  section: 1,
  term: 1,
  examName: 1,
  subjectArea: 1,
  subject: 1,
  academicYear: 1
}, { unique: true });

// Virtual for formatted display (unchanged)
performanceSchema.virtual('examDisplay').get(function () {
  return `${this.examName} - ${this.subjectArea}`;
});

module.exports = mongoose.model('Performance', performanceSchema);