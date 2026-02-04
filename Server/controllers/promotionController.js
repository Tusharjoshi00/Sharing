const PromotionHistory = require('../models/PromotionHistory');
const StudentDetail = require('../models/StudentDetail');

exports.promoteStudents = async (req, res) => {
  try {
    const { studentIds, fromClass, fromSection, toClass, toSection, fromSession, toSession, schoolId: bodySchoolId } = req.body;
    const schoolId = bodySchoolId || req.user.schoolId;

    if (!schoolId) {
      return res.status(400).json({ message: 'schoolId is required' });
    }

    // Validate input
    if (!studentIds || !Array.isArray(studentIds) || studentIds.length === 0) {
      return res.status(400).json({ message: 'studentIds array is required' });
    }
    if (!fromClass || !fromSection || !toClass || !toSection || !fromSession || !toSession) {
      return res.status(400).json({ message: 'All class, section, and session fields are required' });
    }

    // Check if students exist and are in the correct class/section/session AND correct school
    const students = await StudentDetail.find({
      _id: { $in: studentIds },
      'basic.class': fromClass,
      'basic.section': fromSection,
      schoolId: schoolId,
      status: 'active'
    });

    if (students.length !== studentIds.length) {
      return res.status(400).json({ message: 'Some students not found, not active, or not in your school' });
    }

    // Check for duplicate promotion (already in target class)
    const existingInTarget = await StudentDetail.find({
      _id: { $in: studentIds },
      'basic.class': toClass,
      'basic.section': toSection,
      schoolId: schoolId
    });

    if (existingInTarget.length > 0) {
      return res.status(400).json({ message: 'Some students are already in the target class/section' });
    }

    // Update students
    const updateResult = await StudentDetail.updateMany(
      { _id: { $in: studentIds }, schoolId: schoolId },
      {
        $set: {
          'basic.class': toClass,
          'basic.section': toSection,
          'basic.academicYear': toSession // Assuming fromSession/toSession maps to academicYear
        }
      }
    );

    // Create promotion history records
    const promotionRecords = students.map(student => ({
      studentId: student._id,
      fromClass,
      toClass,
      fromSection,
      toSection,
      fromSession,
      toSession,
      schoolId: schoolId,
      promotedAt: new Date(),
      promotedBy: req.user?.id || req.user?._id
    }));

    await PromotionHistory.insertMany(promotionRecords);

    res.json({
      success: true,
      promotedCount: updateResult.modifiedCount,
      message: 'Students promoted successfully'
    });

  } catch (error) {
    console.error('PROMOTION ERROR:', error);
    res.status(500).json({ message: 'Error promoting students', error: error.message });
  }
};
