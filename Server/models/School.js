const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const schoolSchema = new mongoose.Schema({
  // Basic Info
  salesExecutive: {
    type: String, // Keep name for legacy/display
    required: true,
    trim: true
  },
  salesExecutiveId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SalesExecutive',
    required: false
  },
  schoolName: {
    type: String,
    required: true,
    trim: true
  },
  state: {
    type: String,
    required: true,
    trim: true
  },
  district: {
    type: String,
    required: true,
    trim: true
  },
  address: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  contactNo: {
    type: String,
    required: true
  },
  contactPerson: {
    type: String,
    required: true,
    trim: true
  },
  selectBoard: {
    type: String,
    required: true
  },
  grade: {
    type: String,
    required: true
  },
  strength: {
    type: String,
    required: true
  },
  noOfStudents: {
    type: String
  },

  // Product Flags
  tpg: {
    type: Boolean,
    default: false
  },
  talentBox: {
    type: Boolean,
    default: false
  },
  distributor: {
    type: String,
    enum: ['Direct Supply', 'Other Distributor'],
    required: true
  },

  // Files
  consentFile: {
    type: String,     // filename stored
    required: true
  },
  loginFile: {
    type: String,     // filename stored
    required: true
  },

  // Onboarding Status & Credentials
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected'],
    default: 'Pending'
  },
  requestType: {
    type: String,
    enum: ['New', 'Renewal'],
    default: 'New'
  },
  schoolId: {
    type: String,
    unique: true,
    immutable: true
  },
  username: {
    type: String,
    unique: true,
    sparse: true   // allows null but unique when exists
  },
  password: {
    type: String    // will store hashed password
  },
  visiblePassword: {
    type: String    // plain text for admin visibility
  },
  passwordResetRequired: {
    type: Boolean,
    default: true
  },
  // Session Management
  session: {
    type: String,
    required: true,
    trim: true
  },
  sessionEndDate: {
    type: Date,
    required: true
  },
  erpStatus: {
    type: String,
    enum: ['Active', 'Inactive'],
    default: 'Active'
  },

}, { timestamps: true });

// Pre-save hook to generate schoolId if not exists
// Pre-save hook to generate schoolId if not exists
schoolSchema.pre('save', function () {
  if (!this.schoolId) {
    this.schoolId = new mongoose.Types.ObjectId().toString();
  }
});

// Method to compare password
schoolSchema.methods.comparePassword = async function (candidatePassword) {
  if (!this.password) return false;
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('School', schoolSchema);