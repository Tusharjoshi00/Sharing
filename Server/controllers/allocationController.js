// controllers/allocationController.js
const Allocation = require('../models/Allocation');
const Staff = require('../models/Staff'); // For teacher name lookup

const getAllocations = async (req, res) => {
  try {
    const { teacherId, schoolId } = req.query;

    if (!teacherId || !schoolId) {
      return res.status(400).json({
        success: false,
        message: 'Teacher ID and School ID are required'
      });
    }

    const allocations = await Allocation.find({ teacher: teacherId, schoolId })
      .select('-__v -updatedAt teacherName')
      .lean()
      .sort({ class: 1, section: 1 });

    res.status(200).json({
      success: true,
      data: allocations,
      count: allocations.length
    });
  } catch (error) {
    console.error('Get Allocations Error:', error);
    res.status(500).json({ success: false, message: 'Server error while fetching allocations' });
  }
};

// NEW: Get all allocations for a school (for the list)
const getAllAllocations = async (req, res) => {
  try {
    const { schoolId } = req.query;

    if (!schoolId) {
      return res.status(400).json({
        success: false,
        message: 'School ID is required'
      });
    }

    const allocations = await Allocation.find({ schoolId })
      .select('class section subject teacherName allocatedAt')
      .populate('teacher', 'employeeName') // Fallback if teacherName missing
      .lean()
      .sort({ class: 1, section: 1, subject: 1 });

    // Ensure teacherName from populate or stored
    const enriched = allocations.map(alloc => ({
      ...alloc,
      teacherName: alloc.teacherName || alloc.teacher?.employeeName || 'Unknown'
    }));

    res.status(200).json({
      success: true,
      data: enriched,
      count: enriched.length
    });
  } catch (error) {
    console.error('Get All Allocations Error:', error);
    res.status(500).json({ success: false, message: 'Server error while fetching all allocations' });
  }
};

const createAllocations = async (req, res) => {
  try {
    const { teacher, allocations, schoolId } = req.body;

    if (!teacher || !schoolId || !Array.isArray(allocations) || allocations.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Teacher ID, School ID, and valid allocations array are required'
      });
    }

    // Fetch and validate teacher
    const teacherDoc = await Staff.findOne({ _id: teacher, schoolId });
    if (!teacherDoc) {
      return res.status(404).json({
        success: false,
        message: 'Teacher not found for this school'
      });
    }
    const teacherName = teacherDoc.employeeName?.trim();

    // Filter valid allocations (section optional)
    const validAllocations = allocations.filter(alloc =>
      alloc.class?.trim() && alloc.subject?.trim()
    );
    if (validAllocations.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid allocations provided (class and subject required; section optional)'
      });
    }

    console.log('Appending allocations for teacher:', teacherName, validAllocations); // Debug log

    // Create new allocations (default empty section to '')
    const newAllocations = validAllocations.map(alloc => ({
      teacher,
      teacherName,
      class: alloc.class.trim(),
      section: alloc.section?.trim() || '', // Optional: empty if not provided
      subject: alloc.subject.trim(),
      schoolId
    }));

    // Append: Use insertMany (unique index skips dups)
    const savedAllocations = await Allocation.insertMany(newAllocations, { ordered: false });

    res.status(201).json({
      success: true,
      message: `Added ${savedAllocations.length} new allocation(s) successfully`,
      data: savedAllocations.map(a => a.toObject({ getters: true, versionKey: false }))
    });
  } catch (error) {
    console.error('Create Allocations Error:', error);
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Duplicate allocation skipped (already exists for this class/section/subject)'
      });
    }
    res.status(500).json({ success: false, message: 'Server error during save' });
  }
};

// NEW: Update a single allocation (replace old data)
const updateAllocation = async (req, res) => {
  try {
    const { id } = req.params;
    const { class: cls, section, subject, teacher, schoolId } = req.body;

    if (!id || !schoolId || !cls?.trim() || !subject?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Allocation ID, School ID, class, and subject required'
      });
    }

    // Validate teacher (if changed)
    let teacherName = '';
    if (teacher) {
      const teacherDoc = await Staff.findOne({ _id: teacher, schoolId });
      if (!teacherDoc) {
        return res.status(404).json({ success: false, message: 'Teacher not found' });
      }
      teacherName = teacherDoc.employeeName?.trim();
    }

    // Find and update
    const updated = await Allocation.findOneAndUpdate(
      { _id: id, schoolId },
      {
        $set: {
          class: cls.trim(),
          section: section?.trim() || '',
          subject: subject.trim(),
          teacher: teacher || undefined, // Only if provided
          teacherName: teacherName || undefined,
          updatedAt: new Date()
        }
      },
      { new: true, runValidators: true }
    ).select('-__v');

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Allocation not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Allocation updated successfully',
      data: updated
    });
  } catch (error) {
    console.error('Update Allocation Error:', error);
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: 'Duplicate allocation (unique constraint violated)' });
    }
    res.status(500).json({ success: false, message: 'Server error during update' });
  }
};

// NEW: Delete a single allocation
const deleteAllocation = async (req, res) => {
  try {
    const { id } = req.params;
    const { schoolId } = req.body; // For auth check

    if (!id || !schoolId) {
      return res.status(400).json({ success: false, message: 'ID and School ID required' });
    }

    const deleted = await Allocation.findOneAndDelete({ _id: id, schoolId });
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Allocation not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Allocation deleted successfully',
      data: deleted
    });
  } catch (error) {
    console.error('Delete Allocation Error:', error);
    res.status(500).json({ success: false, message: 'Server error during delete' });
  }
};

// NEW: Get teachers allocated to a specific class and subject
const getTeachersForTimetable = async (req, res) => {
  try {
    const { className, subject, schoolId, section } = req.query;

    if (!className || !subject || !schoolId) {
      return res.status(400).json({
        success: false,
        message: 'className, subject, and schoolId are required'
      });
    }

    const query = {
      class: className,
      subject: subject,
      schoolId: schoolId
    };

    if (section) {
      query.section = section;
    }

    const allocations = await Allocation.find(query).select('teacher teacherName').lean();

    res.status(200).json({
      success: true,
      data: allocations
    });
  } catch (error) {
    console.error('Get Teachers for Timetable Error:', error);
    res.status(500).json({ success: false, message: 'Server error while fetching teachers' });
  }
};

module.exports = {
  getAllocations,
  getAllAllocations,
  createAllocations,
  updateAllocation,
  deleteAllocation,
  getTeachersForTimetable
};