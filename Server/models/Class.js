// backend/models/Class.js
const mongoose = require('mongoose');

const classSchema = new mongoose.Schema({
  schoolId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'School',
    required: true
  },
  baseName: {
    type: String,
    required: true,
    trim: true
  },
  sections: [{
    type: String,
    uppercase: true,
    trim: true
  }]
}, { timestamps: true });

// Unique index per school
classSchema.index({ schoolId: 1, baseName: 1 }, { unique: true });

module.exports = mongoose.model('Class', classSchema);