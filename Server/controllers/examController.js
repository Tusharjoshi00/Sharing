const Exam = require('../models/Exam');

// CREATE NEW EXAM
const createExam = async (req, res) => {
  try {
    const {
      schoolId,
      className,
      section,
      semesterName,
      examName,
      examType,
      areaType,
      includeInMarksheet,
      includeInResult,
      hasSubExams,
      subExams,
      startDate,
      endDate,
      totalMarks,
      passingMarks,
      weightage,
      description
    } = req.body;

    // Validation
    if (!schoolId || !className || !section || !semesterName || !areaType) {
      return res.status(400).json({
        success: false,
        message: 'School ID, Class, Section, Semester Name,  and Area Type are required'
      });
    }

    // // Check if exam already exists
    // const existingExam = await Exam.findOne({
    //   schoolId,
    //   className,
    //   section,
    //   semesterName,

    //   academicYear: new Date().getFullYear() + '-' + (new Date().getFullYear() + 1)
    // });

    // if (existingExam) {
    //   return res.status(400).json({ 
    //     success: false,
    //     message: 'Exam with this name already exists for the selected class, section, and semester' 
    //   });
    // }

    // Create new exam
    const exam = new Exam({
      schoolId,
      className,
      section,
      semesterName,
      examName,
      examType, // No default
      areaType,
      includeInMarksheet: includeInMarksheet !== undefined ? includeInMarksheet : true,
      includeInResult: includeInResult !== undefined ? includeInResult : true,
      hasSubExams: hasSubExams || false,
      subExams: hasSubExams && subExams ? subExams : [],
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      totalMarks: totalMarks || 100,
      passingMarks: passingMarks || 33,
      weightage: weightage || 0,
      description
    });

    await exam.save();

    res.status(201).json({
      success: true,
      message: 'Exam created successfully',
      exam
    });

  } catch (err) {
    console.error('Create Exam Error:', err);
    res.status(500).json({
      success: false,
      message: 'Server error while creating exam',
      error: err.message
    });
  }
};

// GET ALL EXAMS FOR A SCHOOL
const getAllExams = async (req, res) => {
  try {
    const { schoolId } = req.query;

    if (!schoolId) {
      return res.status(400).json({
        success: false,
        message: 'School ID is required'
      });
    }

    const exams = await Exam.find({ schoolId })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: exams.length,
      exams
    });

  } catch (err) {
    console.error('Get All Exams Error:', err);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching exams',
      error: err.message
    });
  }
};

// GET EXAM BY ID
const getExamById = async (req, res) => {
  try {
    const { id } = req.params;

    const exam = await Exam.findById(id);

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found'
      });
    }

    res.json({
      success: true,
      exam
    });

  } catch (err) {
    console.error('Get Exam By ID Error:', err);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching exam',
      error: err.message
    });
  }
};

// GET EXAMS BY SEMESTER
const getExamsBySemester = async (req, res) => {
  try {
    const { schoolId, semesterName } = req.query;

    if (!schoolId || !semesterName) {
      return res.status(400).json({
        success: false,
        message: 'School ID and Semester Name are required'
      });
    }

    const exams = await Exam.find({ schoolId, semesterName })
      .sort({ startDate: 1 });

    res.json({
      success: true,
      count: exams.length,
      exams
    });

  } catch (err) {
    console.error('Get Exams By Semester Error:', err);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching exams',
      error: err.message
    });
  }
};

// UPDATE EXAM
const updateExam = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };

    // Prevent changing critical fields
    delete updateData.schoolId;
    delete updateData.academicYear;
    delete updateData.createdAt;

    const updatedExam = await Exam.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (!updatedExam) {
      return res.status(404).json({
        success: false,
        message: "Exam not found"
      });
    }

    return res.json({
      success: true,
      message: "Exam updated successfully",
      exam: updatedExam
    });
  } catch (err) {
    console.error("Update exam error:", err);
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to update exam"
    });
  }
};

// DELETE EXAM
const deleteExam = async (req, res) => {
  try {
    const { id } = req.params;

    const exam = await Exam.findByIdAndDelete(id);

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found'
      });
    }

    res.json({
      success: true,
      message: 'Exam deleted successfully'
    });

  } catch (err) {
    console.error('Delete Exam Error:', err);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting exam',
      error: err.message
    });
  }
};
const updateSubExam = async (req, res) => {
  try {
    const { examId, subExamId } = req.params;
    const { name, maxMarks, passingMarks } = req.body;

    const exam = await Exam.findById(examId);
    if (!exam) return res.status(404).json({ success: false, message: "Exam not found" });

    const sub = exam.subExams.id(subExamId);
    if (!sub) return res.status(404).json({ success: false, message: "Sub-exam not found" });

    if (name !== undefined) sub.name = name.trim();
    if (maxMarks !== undefined) sub.maxMarks = Number(maxMarks);
    if (passingMarks !== undefined) sub.passingMarks = Number(passingMarks);

    await exam.save();

    res.json({ success: true, exam });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// TOGGLE EXAM ACTIVE STATUS
const toggleExamStatus = async (req, res) => {
  try {
    const { id } = req.params;

    const exam = await Exam.findById(id);

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found'
      });
    }

    exam.isActive = !exam.isActive;
    await exam.save();

    res.json({
      success: true,
      message: `Exam ${exam.isActive ? 'activated' : 'deactivated'} successfully`,
      exam
    });

  } catch (err) {
    console.error('Toggle Exam Status Error:', err);
    res.status(500).json({
      success: false,
      message: 'Server error while toggling exam status',
      error: err.message
    });
  }
};

// DECLARE RESULT
const declareResult = async (req, res) => {
  try {
    const { id } = req.params;

    const exam = await Exam.findById(id);

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found'
      });
    }

    exam.resultDeclared = true;
    await exam.save();

    res.json({
      success: true,
      message: 'Result declared successfully',
      exam
    });

  } catch (err) {
    console.error('Declare Result Error:', err);
    res.status(500).json({
      success: false,
      message: 'Server error while declaring result',
      error: err.message
    });
  }
};

// GET /api/exams/filter
const getExamsFiltered = async (req, res) => {
  try {
    const { schoolId, className, section, semesterName, areaType, examName } = req.query;

    const query = { schoolId };
    if (className) query.className = className;
    if (section) query.section = section;
    if (semesterName) query.semesterName = semesterName;
    if (areaType) query.areaType = areaType;
    if (examName) query.examName = examName;

    const exams = await Exam.find(query).lean();

    res.json({ success: true, exams });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  createExam,
  getAllExams,
  getExamById,
  getExamsBySemester,
  updateExam,
  deleteExam,
  toggleExamStatus,
  declareResult,
  getExamsFiltered,
  updateSubExam
};