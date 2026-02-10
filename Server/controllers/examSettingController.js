const ExamSetting = require('../models/ExamSetting');

// 1. CREATE new Exam Settings (POST /api/exam-setting
const createExamSettings = async (req, res) => {
  try {
    const {
      schoolId,
      classNames = ["All"], // default All Classes
      section = "All",
      _id, // omit _id to prevent duplicate key error
      ...settingsData // periodicTest, headerDetails, etc.
    } = req.body;

    // Required fields check
    if (!schoolId || !classNames.length) {
      return res.status(400).json({
        success: false,
        message: "schoolId and classNames (array) are required"
      });
    }

    // Add defaults for required fields if missing
    const defaults = {
      headerDetails: {
        headerLine1: "",
        headerLine2: "",
        headerLine3: "",
        applySchoolHeader: "Yes",
        showStudentImage: "Yes",
        allowExamFullName: "No"
      },
      subjectDetails: {
        coScholastic: {
          show: false,
          header: "",
          termPosition: "Beginning of Header",
          areaContain: "Each Term"
        },
        other: {
          show: false,
          header: "",
          termPosition: "Beginning of Header",
          areaContain: "Each Term"
        },
        additional: {
          show: false,
          header: ""
        },
        groupPosition: "Down"
      },
      marksDetails: {
        marksEntryType: "Marks",
        includeMaxMarksForML: "No",
        includeMaxMarksForAB: "No",
        finalMarksShouldBe: "Total",
        rankGeneratedOn: "Total Marks",
        showScholasticGradeScale: "No",
        showCoScholasticGradeScale: "No",
        gradeScaleFormat: "Vertical",
        showExamMarksWithExamName: "No",
        roundOffMarks: "No",
        typeOfRoundOff: "Upper",
        selectMarksFormat: "2",
        roundOffPercentage: "No"
      },
      extraFieldDetails: {
        showExtraTable: false,
        place: "Top",
        design: "Format 1",
        fields: []
      },
      otherFieldDetails: {
        showOtherValue: false,
        values: []
      },
      signatureDetails: {
        teacher: {
          rank: 1,
          signName: "",
          className: "",
          type: "Manual",
          alignment: "Left",
          imageUrl: ""
        },
        others: []
      },
      otherDetails: {
        rows: []
      },
      marksheetDesign: {
        studentProfile: {
          fontSize: "13",
          fontWeight: "Bold"
        },
        tableHeader: {
          fontSize: "14",
          fontWeight: "Bold",
          bgColor: "#0000ff",
          fontColor: "#000000"
        },
        subjectColumn: {
          fontSize: "12",
          fontWeight: "Normal"
        },
        marksColumn: {
          fontSize: "14",
          fontWeight: "Bold"
        }
      }
    };

    // Merge defaults with provided settingsData
    const mergedSettings = {
      ...defaults,
      ...settingsData,
      headerDetails: { ...defaults.headerDetails, ...settingsData.headerDetails },
      subjectDetails: { ...defaults.subjectDetails, ...settingsData.subjectDetails },
      marksDetails: { ...defaults.marksDetails, ...settingsData.marksDetails },
      extraFieldDetails: { ...defaults.extraFieldDetails, ...settingsData.extraFieldDetails },
      otherFieldDetails: { ...defaults.otherFieldDetails, ...settingsData.otherFieldDetails },
      signatureDetails: { ...defaults.signatureDetails, ...settingsData.signatureDetails },
      otherDetails: { ...defaults.otherDetails, ...settingsData.otherDetails },
      marksheetDesign: { ...defaults.marksheetDesign, ...settingsData.marksheetDesign }
    };

    // CONFLICT RESOLUTION: Ensure these classes are not taken by other settings
    // Remove these classes from any OTHER documents for this school to avoid Unique Index Error
    await ExamSetting.updateMany(
      { schoolId },
      { $pull: { classNames: { $in: classNames } } }
    );

    // Now create fresh
    const newSettings = new ExamSetting({
      schoolId,
      classNames, // ["All"] ya ["1st", "2nd", "Nursery"]
      section,
      ...mergedSettings
    });

    await newSettings.save();

    res.status(201).json({
      success: true,
      message: "Exam settings created successfully",
      data: newSettings
    });
  } catch (error) {
    console.error("Create Exam Settings Error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while creating exam settings",
      error: error.message
    });
  }
};

// 2. GET settings for a specific class (GET /api/exam-settings/:className?schoolId=xxx)
// Agar "All" settings hai to woh bhi return karega (fallback)
const getExamSettings = async (req, res) => {
  try {
    const { schoolId, className } = req.query;

    if (!schoolId) {
      return res.status(400).json({
        success: false,
        message: "schoolId is required"
      });
    }

    let query = { schoolId };

    if (className) {
      query.$or = [
        { classNames: className },
        { classNames: "All" }
      ];
    }

    const settings = await ExamSetting.findOne(query);


    res.status(200).json({
      success: true,
      data: settings
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
};

// 3. UPDATE existing settings (PUT /api/exam-settings/:className)
// classNames array update support
const updateExamSettings = async (req, res) => {
  try {
    const { className } = req.params;
    const { schoolId, classNames, _id, ...updateData } = req.body; // omit _id to prevent issues

    if (!schoolId) {
      return res.status(400).json({
        success: false,
        message: "schoolId is required in body"
      });
    }

    // 1. First find the document we intend to update to get its _id
    const targetDoc = await ExamSetting.findOne({
      schoolId,
      $or: [
        { classNames: className },
        { classNames: "All" }
      ]
    });

    if (!targetDoc) {
      return res.status(404).json({
        success: false,
        message: "Setting not found to update"
      });
    }

    // 2. CONFLICT RESOLUTION: If we are updating classNames, ensure we remove them from OTHERS first
    if (classNames && Array.isArray(classNames)) {
      // Remove 'new' classNames from any document that is NOT the current targetDoc
      await ExamSetting.updateMany(
        {
          schoolId,
          _id: { $ne: targetDoc._id } // Don't touch ourdoc yet
        },
        { $pull: { classNames: { $in: classNames } } }
      );

      // Also add to update data
      updateData.classNames = classNames;
    }

    // 3. Perform the update
    const updatedSettings = await ExamSetting.findByIdAndUpdate(
      targetDoc._id,
      { $set: updateData },
      {
        new: true,
        runValidators: true
      }
    );

    res.status(200).json({
      success: true,
      message: "Exam settings updated successfully",
      data: updatedSettings
    });
  } catch (error) {
    console.error("Update Exam Settings Error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while updating exam settings",
      error: error.message
    });
  }
};

// 4. DELETE settings (DELETE /api/exam-settings/:className?schoolId=xxx)
const deleteExamSettings = async (req, res) => {
  try {
    const { className } = req.params;
    const { schoolId } = req.query;

    if (!schoolId) {
      return res.status(400).json({
        success: false,
        message: "schoolId is required in query"
      });
    }

    const deleted = await ExamSetting.findOneAndDelete({
      schoolId,
      classNames: { $in: [className, "All"] }
    });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "No settings found to delete"
      });
    }

    res.status(200).json({
      success: true,
      message: "Exam settings deleted successfully"
    });
  } catch (error) {
    console.error("Delete Exam Settings Error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while deleting exam settings"
    });
  }
};

module.exports = {
  createExamSettings,
  getExamSettings,
  updateExamSettings,
  deleteExamSettings
};