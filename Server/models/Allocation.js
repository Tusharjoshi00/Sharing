const mongoose = require('mongoose');

const allocationSchema = new mongoose.Schema({
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'Staff', required: true },
  teacherName: { type: String, trim: true }, // For quick access without populate
  class: { type: String, required: true },
 section: { type: String, default: '' },
  subject: { type: String, required: true },
  schoolId: { type: String, required: true },
  allocatedAt: { type: Date, default: Date.now },
}, {
  timestamps: true
});

// Prevent duplicates per teacher/class/section/subject/school
allocationSchema.index({ teacher: 1, class: 1, section: 1, subject: 1, schoolId: 1 }, { unique: true, sparse: true }); // 'sparse' ignores empty sections for uniqueness
module.exports = mongoose.model('Allocation', allocationSchema);