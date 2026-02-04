// controllers/staffAttendanceController.js
const Staff = require('../models/Staff');
const StaffAttendance = require('../models/StaffAttendance');

const markStaffAttendance = async (req, res) => {
  try {
    const { schoolId, date, records } = req.body;

    // ✅ FIX 1: Get authenticated user info for audit trail
    // Standardizing to use req.user.id (populated from standardized JWT)
    const markedBy = req.user?.id;
    const markedByName = req.user?.username || req.user?.schoolName || 'Admin';

    if (!markedBy) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    // ✅ FIX 2: Verify schoolId matches authenticated user (unless MASTER/SUPERADMIN)
    if (req.user.role === 'SCHOOL' && req.user.schoolId.toString() !== schoolId) {
      return res.status(403).json({
        success: false,
        message: 'You can only mark attendance for your own school'
      });
    }

    if (!schoolId || !date || !Array.isArray(records) || records.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'schoolId, date and records array are required'
      });
    }

    // Validate date format (DD-MM-YYYY)
    if (!/^\d{2}-\d{2}-\d{4}$/.test(date)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid date format. Use DD-MM-YYYY'
      });
    }

    // ✅ FIX 3: Date validation - no future dates
    const [day, month, year] = date.split('-').map(Number);
    const inputDate = new Date(year, month - 1, day);
    inputDate.setHours(0, 0, 0, 0); // Reset time to midnight for accurate comparison

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (inputDate > today) {
      return res.status(400).json({
        success: false,
        message: 'Cannot mark attendance for future dates'
      });
    }

    // ✅ FIX 4: Lock period - cannot modify attendance older than 7 days
    const lockDate = new Date();
    lockDate.setDate(lockDate.getDate() - 7);
    lockDate.setHours(0, 0, 0, 0);

    if (inputDate < lockDate) {
      return res.status(400).json({
        success: false,
        message: 'Attendance is locked for dates older than 7 days. Please contact administrator.'
      });
    }

    const attendanceRecords = [];

    for (const record of records) {
      const { staffId, attendance, remarks = '' } = record;

      if (!staffId || !attendance) {
        continue; // skip invalid records
      }

      // Verify staff belongs to this school
      const staff = await Staff.findOne({
        _id: staffId,
        schoolId: schoolId
      });

      if (!staff) {
        continue; // skip if staff not found or not authorized
      }

      // Check if attendance already exists (for modification history)
      const existingAttendance = await StaffAttendance.findOne({ staff: staffId, date });

      // ✅ FIX 5: Upsert with audit trail
      const updatedAttendance = await StaffAttendance.findOneAndUpdate(
        { staff: staffId, date },
        {
          staff: staffId,
          schoolId,
          date,
          attendance,
          remarks,
          markedBy,
          markedByName,
          updatedAt: new Date(),
          // If modifying existing attendance, track the change
          ...(existingAttendance && existingAttendance.attendance !== attendance && {
            $push: {
              modificationHistory: {
                modifiedBy: markedByName,
                modifiedAt: new Date(),
                previousValue: existingAttendance.attendance,
                newValue: attendance
              }
            }
          })
        },
        {
          new: true,
          upsert: true,
          setDefaultsOnInsert: true
        }
      );

      attendanceRecords.push(updatedAttendance);
    }

    res.status(200).json({
      success: true,
      message: 'Staff attendance saved successfully',
      count: attendanceRecords.length,
      date,
      markedBy: markedByName
    });

  } catch (error) {
    console.error('Staff Attendance Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error saving staff attendance',
      error: error.message
    });
  }
};

// Get attendance for a particular date (for one school)
const getStaffAttendanceByDate = async (req, res) => {
  try {
    const { schoolId, date } = req.query;

    if (!schoolId || !date) {
      return res.status(400).json({
        success: false,
        message: 'schoolId and date are required'
      });
    }

    const attendances = await StaffAttendance.find({ schoolId, date })
      .populate('staff', 'employeeName employeeUserName designation department')
      .lean();

    res.status(200).json({
      success: true,
      date,
      count: attendances.length,
      data: attendances
    });

  } catch (error) {
    console.error('Get Staff Attendance Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching staff attendance'
    });
  }
};

// Optional: Get all attendance of one staff member (for history/report)
const getStaffAttendanceHistory = async (req, res) => {
  try {
    const { staffId } = req.params;
    const { schoolId, fromDate, toDate } = req.query;

    if (!schoolId) {
      return res.status(400).json({
        success: false,
        message: 'schoolId is required'
      });
    }

    const query = {
      staff: staffId,
      schoolId
    };

    if (fromDate) query.date = { $gte: fromDate };
    if (toDate) {
      if (query.date) query.date.$lte = toDate;
      else query.date = { $lte: toDate };
    }

    const history = await StaffAttendance.find(query)
      .sort({ date: -1 })
      .lean();

    res.status(200).json({
      success: true,
      staffId,
      count: history.length,
      data: history
    });

  } catch (error) {
    console.error('Staff Attendance History Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = {
  markStaffAttendance,
  getStaffAttendanceByDate,
  getStaffAttendanceHistory
};