const ClassTimetable = require("../models/ClassTimetable");
const Class = require("../models/Class");

const getTeacherSchedule = async (req, res) => {
    try {
        const { schoolId, teacherName } = req.query;

        if (!schoolId || !teacherName) {
            return res.status(400).json({
                success: false,
                message: "schoolId and teacherName are required",
            });
        }

        // 1. Fetch all class timetables for this school
        const classTimetables = await ClassTimetable.find({ schoolId })
            .populate("classId", "baseName")
            .lean();

        const schedule = {};
        // Days we care about
        const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

        // 2. Iterate and find matches for the teacher
        classTimetables.forEach((ct) => {
            const className = ct.classId?.baseName || "Unknown Class";
            const sectionName = ct.section || "";

            days.forEach((day) => {
                const dayData = ct.tableData[day] || {};

                Object.keys(dayData).forEach((periodId) => {
                    const cell = dayData[periodId];
                    if (cell && cell.teacher === teacherName) {
                        if (!schedule[day]) schedule[day] = {};

                        // Period ID (e.g., p1, p2) to avoid collision or map to something useful
                        // In teacher timetable, we might need multiple entries if they teach different classes same day
                        // But usually, one period = one class
                        if (!schedule[day][periodId]) {
                            schedule[day][periodId] = {
                                subject: cell.subject,
                                class: className,
                                section: sectionName,
                            };
                        }
                    }
                });
            });
        });

        res.status(200).json({
            success: true,
            data: schedule,
        });
    } catch (error) {
        console.error("Get Teacher Schedule Error:", error);
        res.status(500).json({
            success: false,
            message: "Server error while fetching teacher schedule",
        });
    }
};

module.exports = { getTeacherSchedule };
