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

    // Find performances
    const userRole = req.user?.role || '';
    const isPrivileged = ['SCHOOL', 'SUPERADMIN', 'Class Teacher', 'Subject Teacher'].includes(userRole);

    let query = {
      schoolId,
      'records.admissionNo': admissionNo
    };

    // If not privileged, enforce result visibility
    if (!isPrivileged) {
      query.records.$elemMatch = {
        admissionNo: admissionNo,
        $or: [
          { resultDeclared: true },
          { $expr: { $eq: ["$isPublished", true] } }
        ]
      };
      // Note: $expr inside elemMatch is restricted in many mongo versions, but we'll stick to logic flow.
      // Actually simpler: Query all, then filter in JS to be safe and consistent.
      // But to optimize fetch, we kept the query tight.
      // For privileged users, we just want "all records for this student".
    }

    const performances = await Performance.find(query).lean();


    // Secondary query if isPublished=true (since above $elemMatch might miss them if resultDeclared is false)
    const publishedPerformances = await Performance.find({
      schoolId,
      isPublished: true,
      'records.admissionNo': admissionNo
    }).lean();

    // Use a Set to avoid duplicates
    const allPerfs = [...performances, ...publishedPerformances];
    const uniquePerfsMap = new Map();
    allPerfs.forEach(p => uniquePerfsMap.set(p._id.toString(), p));

    const summary = Array.from(uniquePerfsMap.values()).map(perf => {
      // Find the specific record for this student
      const studentRecord = perf.records.find(r => r.admissionNo === admissionNo);

      // Safety check: is it allowed?
      const isAllowed = isPrivileged || perf.isPublished === true || studentRecord?.resultDeclared === true;
      if (!isAllowed) return null;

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
    }).filter(item => item !== null);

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

const declareStudentResult = async (req, res) => {
  try {
    const {
      schoolId,
      class: className,
      section,
      term,
      examName,
      subjectArea,
      subject,           // optional
      studentIds         // array of student _id strings
    } = req.body;

    if (!schoolId || !className || !section || !term || !examName || !subjectArea || !Array.isArray(studentIds) || studentIds.length === 0) {
      return res.status(400).json({ success: false, message: 'Required fields missing' });
    }

    const query = {
      schoolId,
      class: className,
      section,
      term,
      examName,
      subjectArea,
      ...(subject && { subject })
    };

    const performance = await Performance.findOne(query);

    if (!performance) {
      // No performance record at all → all skipped
      return res.json({
        success: true,
        declaredCount: 0,
        skippedCount: studentIds.length,
        skipped: studentIds.map(id => ({
          studentId: id,
          name: 'Unknown',
          admissionNo: '—',
          reason: 'No performance record exists for the student'
        })),
        message: 'No performance records found'
      });
    }

    const declared = [];
    const skipped = [];

    performance.records = performance.records.map(record => {
      const sid = record.studentId.toString();
      if (!studentIds.includes(sid)) return record;

      const studentInfo = {
        studentId: sid,
        name: record.studentName || 'Unknown',
        admissionNo: record.admissionNo || '—'
      };



      // Case 1 & 2: Check if performance entry exists (marks field is set)
      const hasPerformance = record.marks !== undefined && record.marks !== null;

      if (!hasPerformance) {
        skipped.push({ ...studentInfo, reason: 'Performance / marks not added' });
        return record;
      }

      // Valid → declare/undeclare
      const newStatus = req.body.status !== undefined ? req.body.status : true;

      // If setting to same status, skip (unless we want to update timestamp)
      if (record.resultDeclared === newStatus) {
        skipped.push({ ...studentInfo, reason: `Already ${newStatus ? 'declared' : 'undeclared'}` });
        return record;
      }

      record.resultDeclared = newStatus;
      if (newStatus) {
        record.declaredAt = new Date();
        record.declaredBy = req.user?.name || req.user?._id?.toString() || 'System';
      } else {
        record.declaredAt = null;
        record.declaredBy = null;
      }
      declared.push(studentInfo);

      return record;
    });

    if (declared.length > 0) {
      await performance.save();
    }

    res.json({
      success: true,
      declaredCount: declared.length,
      skippedCount: skipped.length,
      declared,
      skipped,
      message: declared.length > 0
        ? `${declared.length} student(s) declared successfully`
        : 'No students were eligible for declaration'
    });

  } catch (err) {
    console.error('Declare error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const checkDeclarationStatus = async (req, res) => {
  try {
    const {
      schoolId,
      class: className,
      section,
      term,
      examName,
      subjectArea,
      studentIds
    } = req.body;

    if (!schoolId || !className || !section || !term || !examName || !subjectArea || !Array.isArray(studentIds) || studentIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Required fields missing'
      });
    }

    const query = { schoolId, class: className, section, term, examName, subjectArea };
    const performance = await Performance.findOne(query).lean();

    if (!performance) {
      const statusMap = {};
      studentIds.forEach(id => statusMap[id] = false);
      return res.json({
        success: true,
        statusMap,
        alreadyDeclared: [],
        allUndeclared: studentIds
      });
    }

    const alreadyDeclared = [];
    const undeclared = [];
    const statusMap = {};

    performance.records.forEach(record => {
      const sid = record.studentId.toString();
      if (studentIds.includes(sid)) {
        const isDeclared = record.resultDeclared === true;
        statusMap[sid] = isDeclared;

        if (isDeclared) {
          alreadyDeclared.push({
            studentId: sid,
            name: record.studentName || 'Unknown',
            admissionNo: record.admissionNo || '—'
          });
        } else {
          undeclared.push(sid);
        }
      }
    });

    res.json({
      success: true,
      statusMap,
      alreadyDeclared,
      undeclaredStudentIds: undeclared,
      allSelectedCount: studentIds.length
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Quick check if performance record exists and has data for selected students
const checkPerformanceExists = async (req, res) => {
  try {
    const {
      schoolId,
      class: className,
      section,
      term,
      examName,
      subjectArea,
      studentIds
    } = req.body;

    if (!schoolId || !className || !section || !term || !examName || !subjectArea || !Array.isArray(studentIds)) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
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

    const performance = await Performance.findOne(query).lean();

    if (!performance || !performance.records || performance.records.length === 0) {
      return res.json({
        success: true,
        hasPerformance: false,
        message: 'No performance/marks record found for this exam'
      });
    }

    // Optional: check if any selected student has an entry
    const foundStudents = performance.records
      .filter(r => studentIds.includes(r.studentId.toString()))
      .map(r => ({
        studentId: r.studentId.toString(),
        name: r.studentName || 'Unknown'
      }));

    res.json({
      success: true,
      hasPerformance: true,
      matchedStudentsCount: foundStudents.length,
      message: foundStudents.length > 0
        ? 'Performance record found'
        : 'Performance record exists but none of selected students are in it'
    });

  } catch (err) {
    console.error('checkPerformanceExists error:', err);
    res.status(500).json({
      success: false,
      message: 'Server error during check'
    });
  }
};

const getExamMarksByStudentId = async (req, res) => {
  try {
    const { studentId } = req.params;
    const { schoolId } = req.query;

    if (!studentId || !schoolId) {
      return res.status(400).json({
        success: false,
        message: 'studentId and schoolId are required'
      });
    }

    // Check if user is privileged (School Admin / Teacher)
    // If req.user is populated by auth middleware
    const userRole = req.user?.role || '';
    const isPrivileged = ['SCHOOL', 'SUPERADMIN', 'Class Teacher', 'Subject Teacher', 'Principal'].includes(userRole);

    // Build Query
    const query = {
      schoolId,
      'records.studentId': studentId
    };

    // If NOT privileged (i.e. Student/Parent), enforce publication check
    if (!isPrivileged) {
      query.$or = [
        { isPublished: true },
        { 'records.resultDeclared': true }
      ];
    }

    const performances = await Performance.find(query).lean();

    const marks = [];

    performances.forEach(perf => {
      const studentRecord = perf.records.find(r => r.studentId.toString() === studentId);

      // If privileged, always show. If not, check publication status.
      const isVisible = isPrivileged || (perf.isPublished || (studentRecord && studentRecord.resultDeclared));

      if (studentRecord && isVisible) {
        marks.push({
          examName: perf.examName,
          subjectArea: perf.subjectArea,
          subject: perf.subject,
          term: perf.term,
          academicYear: perf.academicYear,
          marks: studentRecord.marks,
          status: studentRecord.status,
          grade: studentRecord.grade,
          remarks: studentRecord.remarks,
          declaredAt: studentRecord.declaredAt
        });
      }
    });

    res.json({
      success: true,
      marks
    });
  } catch (error) {
    console.error('Error fetching exam marks by student ID:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching marks'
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
  bulkDeletePerformance,
  declareStudentResult,
  checkDeclarationStatus,
  checkPerformanceExists,
  getExamMarksByStudentId
};
