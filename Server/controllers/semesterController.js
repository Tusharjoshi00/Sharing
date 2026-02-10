// semesterController.js
const Semester = require('../models/Semester');

const createSemester = async (req, res) => {
  try {
    const { classes, term, weightage } = req.body;
    const schoolId = req.schoolId; // from auth middleware
    const userId = req.user.id;   // from auth middleware

    // Basic validation
    if (!Array.isArray(classes) || classes.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one class is required'
      });
    }

    if (!term || term.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Valid term name is required'
      });
    }

    if (!weightage || isNaN(weightage) || weightage < 1 || weightage > 100) {
      return res.status(400).json({
        success: false,
        message: 'Weightage must be a number between 1 and 100'
      });
    }

    // Check if term already exists for this school (case-insensitive)
    const existing = await Semester.findOne({
      schoolId,
      term: { $regex: new RegExp(`^${term.trim()}$`, "i") }
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'Semester already there. Add class from edit.'
      });
    }

    const newSemester = new Semester({
      schoolId,
      term: term.trim(),
      weightage: Number(weightage),
      classes,
      createdBy: userId
    });

    await newSemester.save();

    return res.status(201).json({
      success: true,
      message: 'Semester/Term created successfully',
      data: newSemester
    });
  } catch (error) {
    console.error('Create semester error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while creating semester',
      error: error.message
    });
  }
};

const getAllSemesters = async (req, res) => {
  try {
    const schoolId = req.schoolId;
    const { className } = req.query;

    let query = { schoolId };

    // If className is provided, filter semesters assigned to that class
    if (className) {
      query.classes = { $in: [className] };
    }

    const semesters = await Semester.find(query)
      .sort({ createdAt: -1 })
      .lean();

    return res.json({
      success: true,
      count: semesters.length,
      data: semesters
    });
  } catch (error) {
    console.error('Get semesters error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching semesters'
    });
  }
};

// ── NEW: Update Semester ───────────────────────────────────────
const updateSemester = async (req, res) => {
  try {
    const { id } = req.params;
    const { classes, term, weightage } = req.body;
    const schoolId = req.schoolId;

    if (!id) {
      return res.status(400).json({ success: false, message: 'Semester ID is required' });
    }

    const semester = await Semester.findOne({ _id: id, schoolId });
    if (!semester) {
      return res.status(404).json({
        success: false,
        message: 'Semester not found or you do not have permission'
      });
    }

    // Update only provided fields
    if (classes !== undefined) {
      if (!Array.isArray(classes) || classes.length === 0) {
        return res.status(400).json({ success: false, message: 'Classes array cannot be empty' });
      }
      semester.classes = classes;
    }

    if (term !== undefined && term.trim()) {
      semester.term = term.trim();
    }

    if (weightage !== undefined) {
      if (isNaN(weightage) || weightage < 1 || weightage > 100) {
        return res.status(400).json({
          success: false,
          message: 'Weightage must be a number between 1 and 100'
        });
      }
      semester.weightage = Number(weightage);
    }

    await semester.save();

    return res.json({
      success: true,
      message: 'Semester updated successfully',
      data: semester
    });
  } catch (error) {
    console.error('Update semester error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while updating semester',
      error: error.message
    });
  }
};

// ── NEW: Delete Semester ───────────────────────────────────────
const deleteSemester = async (req, res) => {
  try {
    const { id } = req.params;
    const schoolId = req.schoolId;

    if (!id) {
      return res.status(400).json({ success: false, message: 'Semester ID is required' });
    }

    const deleted = await Semester.findOneAndDelete({ _id: id, schoolId });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Semester not found or you do not have permission'
      });
    }

    return res.json({
      success: true,
      message: 'Semester deleted successfully'
    });
  } catch (error) {
    console.error('Delete semester error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while deleting semester',
      error: error.message
    });
  }
};

module.exports = {
  createSemester,
  getAllSemesters,
  updateSemester,
  deleteSemester
};