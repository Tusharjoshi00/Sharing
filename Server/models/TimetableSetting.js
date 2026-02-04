const mongoose = require("mongoose");

const periodSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },          // assembly, p1, sb1, l1
    label: { type: String, required: true },       // Period 1, Lunch Break
    summer: { type: String, required: true },      // 08:00 - 08:45
    winter: { type: String, required: true },      // 08:30 - 09:15
  },
  { _id: false }
);

const timetableSettingsSchema = new mongoose.Schema(
  {
    // 🔗 RELATION
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "School",
      required: true,
    },

    // BASIC TIME SETTINGS
    summerStart: { type: String, required: true },
    winterStart: { type: String, required: true },

    periodCount: { type: Number, required: true },
    periodDuration: { type: Number, required: true },

    // ASSEMBLY
    assemblyDuration: { type: Number },

    // BREAKS
    lunchAfter: { type: Number },
    lunchDuration: { type: Number },
    shortBreakAfter: { type: Number },
    shortBreakDuration: { type: Number },

    // SCHOOL CONFIG
    workingDays: [{ type: String, required: true }],
    effectiveFrom: { type: Date },

    // GENERATED TIMELINE
    periods: [periodSchema],
  },
  { timestamps: true }
);

// ONE SETTINGS PER SCHOOL
timetableSettingsSchema.index({ schoolId: 1 }, { unique: true });

module.exports = mongoose.model("TimetableSettings", timetableSettingsSchema);