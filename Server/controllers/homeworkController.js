const Homework = require('../models/Homework');
const HomeworkSubmission = require('../models/HomeworkSubmission');
const Student = require('../models/StudentDetail'); // Assuming this exists for validation

// Create Homework
exports.createHomework = async (req, res) => {
    try {
        const {
            schoolId, // Add schoolId to destructuring
            class: className, // Renaming to avoid keyword conflict
            section,
            subject,
            title,
            description,
            dueDate
        } = req.body;

        const attachments = req.files ? req.files.map(file => file.path) : [];

        const newHomework = new Homework({
            schoolId: schoolId || "60d5f3f77a5e4b3e8c8e8b3a", // Use provided or fallback (though fallback is in model too)
            class: className,
            section,
            subject,
            title,
            description,
            dueDate,
            attachments
        });

        await newHomework.save();
        res.status(201).json({ message: 'Homework assigned successfully', homework: newHomework });
    } catch (error) {
        console.error("Error signing homework:", error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Get Homework by Teacher (Actually gets all for now, as we don't have teacher auth fully integrated in this snippet)
// Ideally filter by teacherId if available in req.user
exports.getHomeworkByTeacher = async (req, res) => {
    try {
        // In a real app: const teacherId = req.user.id;
        // const homeworks = await Homework.find({ teacherId }).sort({ createdAt: -1 });
        const homeworks = await Homework.find().sort({ createdAt: -1 });
        res.status(200).json(homeworks);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Get Homework Details with Submissions
// Get Homework Details with Submissions
exports.getHomeworkDetails = async (req, res) => {
    try {
        const homework = await Homework.findById(req.params.id);
        if (!homework) return res.status(404).json({ message: 'Homework not found' });

        const submissions = await HomeworkSubmission.find({ homeworkId: req.params.id });

        // 1. Get students by matching Class/Section (Best Effort)
        let students = [];
        try {
            // Flexible matching for class (e.g. "6" matches "6", "06", "6th")
            // We use regex to match the number part at least
            const classRegex = new RegExp(`^0?${homework.class}(th|st|nd|rd)?$`, 'i');

            students = await Student.find({
                "basic.class": { $in: [homework.class, classRegex] }, // Try exact text or regex
                "basic.section": { $regex: new RegExp(`^${homework.section}$`, 'i') } // Case insensitive section
            });
        } catch (err) {
            console.warn("Could not fetch students for pending list", err);
        }

        // 2. Ensure all students who submitted are in the list
        // (Fixes issue where mismatched class/section hides submissions)
        const studentMap = {};
        students.forEach(s => studentMap[s.basic.admissionNo] = s);

        const submittedStudentIds = submissions.map(s => s.studentId);

        // Find students who submitted but weren't found in the class query
        const missingStudentIds = submittedStudentIds.filter(id => !studentMap[id]);

        if (missingStudentIds.length > 0) {
            const missingStudents = await Student.find({ "basic.admissionNo": { $in: missingStudentIds } });
            missingStudents.forEach(s => {
                studentMap[s.basic.admissionNo] = s;
                students.push(s);
            });
        }

        // Map submissions to students
        const submissionMap = {};
        submissions.forEach(sub => {
            submissionMap[sub.studentId] = sub;
        });

        const studentStatusList = students.map(student => {
            const admissionNo = student.basic.admissionNo;
            const submission = submissionMap[admissionNo];
            return {
                studentId: admissionNo,
                studentName: student.basic.name, // Ensure this matches model field (basic.name is usually virtual or first+last)
                // Fallback name logic if basic.name is empty
                studentName: student.basic.name || `${student.basic.firstName} ${student.basic.lastName || ''}`.trim(),
                status: submission ? submission.status : 'Pending',
                submission: submission || null
            };
        });

        res.status(200).json({ homework, submissions, studentStatusList });
    } catch (error) {
        console.error("Error getting homework details:", error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Grade Submission
exports.gradeSubmission = async (req, res) => {
    try {
        const { status, grade, feedback } = req.body;
        const submission = await HomeworkSubmission.findByIdAndUpdate(
            req.params.submissionId,
            { status, grade, feedback },
            { new: true }
        );
        res.status(200).json(submission);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Get Homework for Student (Based on Class/Section)
exports.getHomeworkForStudent = async (req, res) => {
    try {
        const { class: className, section, schoolId } = req.query; // Expecting query params

        if (!className || !section) {
            return res.status(400).json({ message: 'Class and Section are required' });
        }

        // Filter object
        const filter = { class: className, section };

        // If schoolId is provided, force filter by it. 
        if (schoolId) {
            filter.schoolId = schoolId;
        }

        console.log("Fetching homework with filter:", filter); // DEBUG LOG

        const homeworks = await Homework.find(filter).sort({ dueDate: 1 });
        console.log("Found homeworks:", homeworks.length); // DEBUG LOG
        res.json(homeworks);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Submit Homework (Student)
exports.submitHomework = async (req, res) => {
    try {
        const { homeworkId, studentId, studentName, additionalNotes } = req.body;

        // Validation
        if (!homeworkId || !studentId) {
            return res.status(400).json({ message: 'Missing required fields' });
        }

        const homework = await Homework.findById(homeworkId);
        if (!homework) {
            return res.status(404).json({ message: 'Homework not found' });
        }

        // Check if already submitted
        const existingSubmission = await HomeworkSubmission.findOne({ homeworkId, studentId });
        if (existingSubmission) {
            return res.status(400).json({ message: 'You have already submitted this assignment.' });
        }

        const attachments = req.files ? req.files.map(file => file.path) : [];

        // Determine status based on due date
        const isLate = new Date() > new Date(homework.dueDate);
        const status = isLate ? 'Late' : 'Submitted';

        const newSubmission = new HomeworkSubmission({
            homeworkId,
            studentId,
            studentName,
            status,
            attachments,
            studentNote: additionalNotes // Save additionalNotes to studentNote
        });

        await newSubmission.save();
        res.status(201).json({ message: 'Homework submitted successfully', submission: newSubmission });

    } catch (error) {
        console.error("Submission error:", error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};
