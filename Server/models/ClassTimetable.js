const mongoose = require("mongoose");

const classTimetableSchema = new mongoose.Schema(
  {
    // 🔗 RELATIONS
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "School",
      required: true,
      index: true,
    },

    classId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Class",
      required: true,
      index: true,
    },

    section: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },

    /**
     * tableData structure:
     * {
     *   Monday: {
     *     p1: { subject: "Math", teacher: "Amit Sharma" },
     *     p2: { subject: "English", teacher: "Neha Verma" }
     *   },
     *   Tuesday: { ... }
     * }
     */
    tableData: {
      type: Object,
      required: true,
    },
  },
  { timestamps: true }
);

// ONE TIMETABLE PER CLASS + SECTION + SCHOOL
classTimetableSchema.index(
  { schoolId: 1, classId: 1, section: 1 },
  { unique: true }
);

module.exports = mongoose.model("ClassTimetable", classTimetableSchema);