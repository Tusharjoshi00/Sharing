// Semester.js
const mongoose = require('mongoose');

const semesterSchema = new mongoose.Schema({
  schoolId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'School',
    required: true,
    index: true
  },
  term: {
    type: String,
    required: [true, 'Term name is required'],
    trim: true,
    minlength: [2, 'Term name must be at least 2 characters'],
    maxlength: [60, 'Term name cannot exceed 60 characters']
  },
  weightage: {
    type: Number,
    required: [true, 'Weightage is required'],
    min: [1, 'Weightage must be at least 1%'],
    max: [100, 'Weightage cannot exceed 100%']
  },
  classes: [{
    type: String,   // storing baseName / name / class code – flexible
    required: true
  }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// IMPORTANT: We removed / commented the unique index
// Do NOT uncomment this unless you want term names to be unique per school
// semesterSchema.index({ schoolId: 1, term: 1 }, { unique: true });

// Optional virtual (if you want to populate class info later)
semesterSchema.virtual('classDetails', {
  ref: 'Class',
  localField: 'classes',
  foreignField: 'baseName',   // change to '_id' if you store ObjectIds later
  justOne: false
});

module.exports = mongoose.model('Semester', semesterSchema);