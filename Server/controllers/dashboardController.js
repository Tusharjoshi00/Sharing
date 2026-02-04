const Student = require("../models/StudentDetail");
const Staff = require("../models/Staff");
const Attendance = require("../models/Attendance");
const StaffAttendance = require("../models/StaffAttendance");

/**
 * Get School Dashboard Stats
 * Aggregates counts for students, staff, and today's attendance
 */
exports.getSchoolStats = async (req, res) => {
    try {
        const { schoolId } = req.query;

        if (!schoolId) {
            return res.status(400).json({
                success: false,
                message: "School ID is required",
            });
        }

        // 1. Total Students
        const totalStudents = await Student.countDocuments({
            schoolId,
            status: 'active'
        });

        // 2. Total Staff
        const totalStaff = await Staff.countDocuments({
            schoolId,
            status: 'active'
        });

        // 3. Today's Student Attendance
        const today = new Date();
        const todayStart = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()));

        const studentAttendanceDoc = await Attendance.findOne({
            schoolId,
            date: todayStart
        });

        let studentPresence = 0;
        if (studentAttendanceDoc && studentAttendanceDoc.records) {
            const presentCount = studentAttendanceDoc.records.filter(r => r.status === 'Present').length;
            const totalMarked = studentAttendanceDoc.records.length;
            studentPresence = totalMarked > 0 ? Math.round((presentCount / totalMarked) * 100) : 0;
        }

        // 4. Today's Staff Attendance
        const staffAttendanceDoc = await StaffAttendance.findOne({
            schoolId,
            date: todayStart
        });

        let staffPresence = 0;
        if (staffAttendanceDoc && staffAttendanceDoc.records) {
            const presentCount = staffAttendanceDoc.records.filter(r => r.attendance === 'Present').length;
            const totalMarked = staffAttendanceDoc.records.length;
            staffPresence = totalMarked > 0 ? Math.round((presentCount / totalMarked) * 100) : 0;
        }

        // 5. Placeholders for Fees and SMS
        // These will be implemented when the modules are backend-ready
        const feesProcessed = 0;
        const smsSent = 0;

        res.status(200).json({
            success: true,
            data: {
                students: totalStudents,
                staff: totalStaff,
                fees: feesProcessed,
                studentPresence: `${studentPresence}%`,
                staffPresence: `${staffPresence}%`,
                sms: smsSent
            }
        });

    } catch (error) {
        console.error("Dashboard Stats Error:", error);
        res.status(500).json({
            success: false,
            message: "Error fetching dashboard statistics",
            error: error.message
        });
    }
};
