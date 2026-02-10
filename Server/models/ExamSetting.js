const mongoose = require('mongoose');

const examSettingSchema = new mongoose.Schema({
  schoolId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'School',
    required: true,
    index: true
  },

  // ── UPDATED: Multiple classes support ──
  classNames: {
    type: [String],                   // ["All"] ya ["1st", "2nd", "Nursery", ...]
    required: true,
    minlength: 1,                     // kam se kam ek class chahiye
    default: ["All"],
    index: true
  },

  section: {
    type: String,
    trim: true,
    default: "All"
  },

  academicYear: {
    type: String,
    default: () => {
      const now = new Date();
      const year = now.getFullYear();
      return `${year}-${year + 1}`;
    },
    trim: true
  },



  // ── TAB 2: Header Details ──
  headerDetails: {
    headerLine1: { type: String, default: "" },
    headerLine2: { type: String, default: "" },
    headerLine3: { type: String, default: "" },
    applySchoolHeader: { type: String, enum: ['Yes', 'No'], default: 'Yes' },
    showStudentImage: { type: String, enum: ['Yes', 'No'], default: 'Yes' },
    allowExamFullName: { type: String, enum: ['Yes', 'No'], default: 'No' }
  },

  // ── TAB 3: Marks Details ──
  marksDetails: {
    marksEntryType: { type: String, enum: ['Marks', 'Grade'], default: 'Marks' },
    includeMaxMarksForML: { type: String, enum: ['Yes', 'No'], default: 'No' },
    includeMaxMarksForAB: { type: String, enum: ['Yes', 'No'], default: 'No' },
    finalMarksShouldBe: { type: String, enum: ['Total', 'Average', 'Percentage'], default: "Total" },
    rankGeneratedOn: { type: String, default: 'Total Marks' },
    showScholasticGradeScale: { type: String, enum: ['Yes', 'No'], default: 'No' },
    showCoScholasticGradeScale: { type: String, enum: ['Yes', 'No'], default: 'No' },
    gradeScaleFormat: { type: String, enum: ['Horizontal', 'Vertical'], default: 'Vertical' },
    showExamMarksWithExamName: { type: String, enum: ['Yes', 'No'], default: 'No' },
    roundOffMarks: { type: String, enum: ['Yes', 'No'], default: 'No' },
    typeOfRoundOff: { type: String, enum: ['Upper', 'Mid', 'Lower'], default: 'Upper' },
    selectMarksFormat: { type: String, default: '2' },
    roundOffPercentage: { type: String, enum: ['Yes', 'No'], default: 'No' },
    // New Fields
    gradeRules: [{
      minMarks: Number,
      maxMarks: Number,
      grade: String
    }],
    passingPercentage: { type: Number, default: 33 }
  },

  // ── TAB 4: Subject Details ──
  subjectDetails: {
    coScholastic: {
      show: { type: Boolean, default: false },
      header: { type: String, default: '' },
      termPosition: { type: String, enum: ['Beginning of Header', 'End of Header', "Don't Add Term Name"], default: 'Beginning of Header' },
      areaContain: { type: String, enum: ['Each Term', 'Last Term'], default: 'Each Term' }
    },
    other: { type: Object, default: {} }, // same structure as coScholastic
    additional: {
      show: { type: Boolean, default: false },
      header: { type: String, default: '' }
    },
    groupPosition: { type: String, enum: ['Top', 'Down'], default: 'Down' }
  },

  // ── TAB 5: Extra Field Details ──
  extraFieldDetails: {
    showExtraTable: { type: Boolean, default: false },
    place: { type: String, enum: ['Top', 'Bottom'], default: 'Top' },
    design: { type: String, enum: ['Format 1', 'Format 2'], default: 'Format 1' },
    fields: [{
      name: String,
      rank: Number,
      selected: Boolean,
      termSetting: { type: String, enum: ['All Term', 'Last Term'], default: 'Last Term' }
    }]
  },

  // ── TAB 6: Other Field Details ──
  otherFieldDetails: {
    showOtherValue: { type: Boolean, default: false },
    values: [{
      name: String,
      rank: Number,
      label: String,
      basis: { type: String, enum: ['ERP', 'Manual'], default: 'ERP' },
      value: String,
      selected: Boolean
    }]
  },

  // ── TAB 7: Signature Details ──
  signatureDetails: {
    teacher: {
      rank: { type: Number, default: 1 },
      signName: String,
      className: String,
      type: { type: String, enum: ['Manual', 'Image'], default: 'Manual' },
      alignment: { type: String, enum: ['Left', 'Center', 'Right'], default: 'Left' },
      imageUrl: String // Cloudinary ya AWS URL
    },
    others: [{
      rank: Number,
      signName: String,
      type: { type: String, enum: ['Manual', 'Image'], default: 'Manual' },
      alignment: { type: String, enum: ['Left', 'Center', 'Right'], default: 'Left' },
      imageUrl: String
    }]
  },

  // ── TAB 8: Other Details ──
  otherDetails: {
    rows: [{
      sNo: Number,
      detail: String,
      yesNo: { type: String, enum: ['Yes', 'No'], default: 'No' },
      nameIfYes: String,
      extraSetting: String
    }]
  },

  // ── TAB 9: Marksheet Design ──
  marksheetDesign: {
    studentProfile: {
      fontSize: { type: String, default: '13' },
      fontWeight: { type: String, enum: ['Bold', 'Normal'], default: 'Bold' }
    },
    tableHeader: {
      fontSize: { type: String, default: '14' },
      fontWeight: { type: String, enum: ['Bold', 'Normal'], default: 'Bold' },
      bgColor: { type: String, default: '#0000ff' },
      fontColor: { type: String, default: '#000000' }
    },
    subjectColumn: {
      fontSize: { type: String, default: '12' },
      fontWeight: { type: String, enum: ['Bold', 'Normal'], default: 'Normal' }
    },
    marksColumn: {
      fontSize: { type: String, default: '14' },
      fontWeight: { type: String, enum: ['Bold', 'Normal'], default: 'Bold' }
    },
    marksheetFormat: {
      type: String,
      enum: ['Standard', 'Complex'],
      default: 'Standard'
    }
  },

  // Common fields
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// ── UNIQUE INDEX: Ek school ke liye multiple classNames ka combination unique rahe (All ke case mein bhi) ──
examSettingSchema.index({ schoolId: 1, classNames: 1 }, { unique: true });

module.exports = mongoose.model('ExamSetting', examSettingSchema);