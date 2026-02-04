const Performance = require('../models/Performance');
const StudentDetail = require('../models/StudentDetail');

// ─────────────────────────────────────────────────────────────
// Existing functions (unchanged except savePerformanceMarks)
// ─────────────────────────────────────────────────────────────

const getStudentsForPerformance = async (req, res) => {
  try {
    const { className, section, schoolId } = req.query;

    if (!className || !section || !schoolId) {
      return res.status(400).json({ message: 'Class, section and schoolId are required' });
    }

    const students = await StudentDetail.find({
      schoolId,
      'basic.class': className,
      'basic.section': section,
      status: 'active'
    }).select('basic.admissionNo basic.rollNo basic.name basic.firstName basic.lastName _id');

    const formattedStudents = students.map(student => ({
      id: student._id,
      adm: student.basic.admissionNo,
      roll: student.basic.rollNo,
      name: student.basic.name || `${student.basic.firstName} ${student.basic.lastName || ''}`.trim(),
      className: student.basic.class,
      section: student.basic.section
    }));

    res.json(formattedStudents);
  } catch (error) {
    console.error('Error fetching students for performance:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const savePerformanceMarks = async (req, res) => {
  try {
    const {
      schoolId,
      class: className,
      section,
      term,                  // ← NEW: now required
      examName,
      subjectArea,
      subject,
      records
    } = req.body;

    if (!schoolId || !className || !section || !term || !examName || !subjectArea || !subject || !Array.isArray(records)) {
      return res.status(400).json({
        message: 'All fields are required: schoolId, class, section, term, examName, subjectArea, subject, records'
      });
    }

    const formattedRecords = records.map(r => ({
      studentId: r.studentId,
      admissionNo: r.admissionNo || r.adm,
      rollNo: r.rollNo || r.roll,
      studentName: r.studentName || r.name,
      marks: r.marks !== undefined ? r.marks : null,
      subMarks: r.subMarks || {},
      status: r.status || 'MARKS',
      grade: r.grade || '',
      remarks: r.remarks || ''
    }));

    const performance = await Performance.findOneAndUpdate(
      {
        schoolId,
        class: className,
        section,
        term,
        examName,
        subjectArea,
        subject
      },
      {
        schoolId,
        class: className,
        section,
        term,
        examName,
        subjectArea,
        subject,
        records: formattedRecords,
        totalStudents: formattedRecords.length,
        markedBy: req.user?.name || 'System'
      },
      {
        upsert: true,
        new: true,
        runValidators: true
      }
    );

    res.json({ message: 'Performance marks saved successfully', performance });
  } catch (error) {
    console.error("PERFORMANCE SAVE ERROR:", error);
    res.status(500).json({ message: error.message });
  }
};

const getPerformanceRecords = async (req, res) => {
  try {
    const {
      schoolId,
      class: className,
      section,
      term,
      examName,
      subjectArea,
      subject
    } = req.query;

    if (!schoolId || !className || !section || !term || !examName || !subjectArea) {
      return res.status(400).json({
        message: 'Required parameters: schoolId, class, section, term, examName, subjectArea'
      });
    }

    const query = {
      schoolId,
      class: className,
      section,
      term,
      examName,
      subjectArea
    };

    // Include subject if provided (makes fetch more precise)
    if (subject) {
      query.subject = subject;
    }

    const performance = await Performance.findOne(query);

    if (!performance) {
      return res.json({ records: [] });
    }

    res.json({
      records: performance.records.map(record => ({
        studentId: record.studentId,
        admissionNo: record.admissionNo,
        rollNo: record.rollNo,
        studentName: record.studentName,
        marks: record.marks,
        subMarks: record.subMarks || {},
        hasSubMarks: Object.keys(record.subMarks || {}).length > 0,
        status: record.status,
        grade: record.grade,
        remarks: record.remarks
      })),
      // Optional: also return some metadata
      term: performance.term,
      subject: performance.subject,
      totalStudents: performance.totalStudents
    });
  } catch (error) {
    console.error('Error fetching performance records:', error);
    res.status(500).json({ message: 'Server error while fetching performance records' });
  }
};

const getPerformanceExams = async (req, res) => {
  try {
    const { schoolId, class: className, section } = req.query;

    if (!schoolId || !className || !section) {
      return res.status(400).json({ message: 'SchoolId, class and section are required' });
    }

    const performances = await Performance.find({
      schoolId,
      class: className,
      section
    }).select('examName subjectArea term subject academicYear isPublished createdAt');

    res.json(performances);
  } catch (error) {
    console.error('Error fetching performance exams:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getStudentPerformanceSummary = async (req, res) => {
  try {
    const { admissionNo } = req.params;
    const { schoolId } = req.query;

    if (!admissionNo || !schoolId) {
      return res.status(400).json({ message: 'Admission number and schoolId are required' });
    }

    const performances = await Performance.find({
      schoolId,
      'records.admissionNo': admissionNo,
      isPublished: true
    }).select('examName subjectArea term subject records.$ academicYear');

    const summary = performances.map(perf => {
      const studentRecord = perf.records[0];
      return {
        examName: perf.examName,
        subjectArea: perf.subjectArea,
        term: perf.term,
        subject: perf.subject,
        academicYear: perf.academicYear,
        marks: studentRecord.marks,
        status: studentRecord.status,
        grade: studentRecord.grade,
        remarks: studentRecord.remarks
      };
    });

    res.json(summary);
  } catch (error) {
    console.error('Error fetching student performance summary:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const togglePublishResults = async (req, res) => {
  try {
    const { schoolId, class: className, section, examName, subjectArea, isPublished } = req.body;

    if (!schoolId || !className || !section || !examName || !subjectArea) {
      return res.status(400).json({ message: 'All fields including schoolId are required' });
    }

    const updateData = { isPublished };
    if (isPublished) {
      updateData.publishedAt = new Date();
    }

    const performance = await Performance.findOneAndUpdate(
      { schoolId, class: className, section, examName, subjectArea },
      updateData,
      { new: true }
    );

    if (!performance) {
      return res.status(404).json({ message: 'Performance record not found' });
    }

    res.json({
      message: `Results ${isPublished ? 'published' : 'unpublished'} successfully`,
      performance
    });
  } catch (error) {
    console.error('Error toggling publish status:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// ─────────────────────────────────────────────────────────────
// NEW FUNCTIONS - for Delete Exam Performance feature
// ─────────────────────────────────────────────────────────────

const searchPerformanceForDelete = async (req, res) => {
  try {
    const {
      schoolId,
      class: className,
      section,
      term,
      examName,
      subjectArea
    } = req.query;

    if (!schoolId || !className || !term || !examName || !subjectArea) {
      return res.status(400).json({
        success: false,
        message: 'schoolId, class, term, examName, subjectArea are required'
      });
    }

    const query = {
      schoolId,
      class: className,
      term,
      examName,
      subjectArea
    };

    if (section) {
      query.section = section;
    }

    const performances = await Performance.find(query)
      .select('_id subject examName term subjectArea records.length totalStudents createdAt')
      .sort({ createdAt: -1 })
      .lean();

    return res.json({
      success: true,
      count: performances.length,
      data: performances.map(p => ({
        _id: p._id,
        subject: p.subject,
        examName: p.examName,
        term: p.term,
        subjectArea: p.subjectArea,
        studentCount: p.records?.length || p.totalStudents || 0,
        createdAt: p.createdAt
      }))
    });
  } catch (error) {
    console.error('Search performance for delete error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while searching performance records'
    });
  }
};

const deletePerformance = async (req, res) => {
  try {
    const { id } = req.params;
    const schoolId = req.body.schoolId || req.query.schoolId;

    if (!id) {
      return res.status(400).json({ success: false, message: 'Performance ID is required' });
    }

    if (!schoolId) {
      return res.status(400).json({ success: false, message: 'School ID is required' });
    }

    const deleted = await Performance.findOneAndDelete({
      _id: id,
      schoolId
    });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Performance record not found or you do not have permission'
      });
    }

    return res.json({
      success: true,
      message: 'Performance record deleted successfully',
      deletedId: id
    });
  } catch (error) {
    console.error('Delete performance error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while deleting performance'
    });
  }
};

const bulkDeletePerformance = async (req, res) => {
  try {
    const { ids, schoolId } = req.body;

    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an array of performance IDs to delete'
      });
    }

    if (!schoolId) {
      return res.status(400).json({
        success: false,
        message: 'School ID is required'
      });
    }

    const result = await Performance.deleteMany({
      _id: { $in: ids },
      schoolId
    });

    return res.json({
      success: true,
      message: `Successfully deleted ${result.deletedCount} performance records`,
      deletedCount: result.deletedCount
    });
  } catch (error) {
    console.error('Bulk delete performance error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error during bulk delete'
    });
  }
};

// ─────────────────────────────────────────────────────────────
// Export ALL functions
// ─────────────────────────────────────────────────────────────

module.exports = {
  getStudentsForPerformance,
  savePerformanceMarks,
  getPerformanceRecords,
  getPerformanceExams,
  getStudentPerformanceSummary,
  togglePublishResults,
  searchPerformanceForDelete,
  deletePerformance,
  bulkDeletePerformance
};