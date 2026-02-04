// controllers/superAdminController.js
const School = require('../models/School');
const StudentDetail = require('../models/StudentDetail');
const Staff = require('../models/Staff');
const User = require('../models/User');

const getGlobalStats = async (req, res) => {
    try {
        const [schools, students, staff] = await Promise.all([
            School.find({}),
            StudentDetail.find({}),
            Staff.find({})
        ]);

        const stats = {
            counts: {
                schools: {
                    total: schools.length,
                    active: schools.filter(s => s.status === 'Approved').length,
                    inactive: schools.filter(s => s.status !== 'Approved').length
                },
                students: {
                    total: students.length,
                    active: students.filter(s => s.status === 'active' || s.status === 'Active').length,
                    inactive: students.filter(s => s.status === 'inactive' || s.status === 'Inactive').length
                },
                staff: {
                    total: staff.length,
                    active: staff.filter(s => s.status === 'Active' || s.status === 'active').length,
                    inactive: staff.filter(s => s.status === 'Inactive' || s.status === 'inactive').length
                }
            },
            charts: {
                enrollment: await getEnrollmentStats(),
                erpUsage: {
                    using: schools.length, // Currently all in DB are and should be using ERP
                    notUsing: 0
                }
            }
        };

        res.json({ success: true, data: stats });
    } catch (error) {
        console.error('Global stats error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

const getEnrollmentStats = async () => {
    const schools = await School.find({ status: 'Approved' }).limit(10);
    const enrollmentData = await Promise.all(schools.map(async (school) => {
        const counts = await StudentDetail.aggregate([
            { $match: { schoolId: school._id } },
            { $group: { _id: "$basic.academicYear", count: { $sum: 1 } } }
        ]);

        const sessions = { "2023-24": 0, "2024-25": 0 };
        counts.forEach(c => {
            if (c._id && sessions.hasOwnProperty(c._id)) {
                sessions[c._id] = c.count;
            }
        });

        return {
            name: school.schoolName,
            data: [sessions["2023-24"], sessions["2024-25"]]
        };
    }));
    return enrollmentData;
};

// MASTER USER MANAGEMENT
const getMasterUsers = async (req, res) => {
    try {
        const users = await User.find({ type: 'MASTER' }).select('+tempPlainPassword');
        res.json({ success: true, data: users });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

const createMasterUser = async (req, res) => {
    try {
        const { username } = req.body;
        const fullUsername = `${username.toLowerCase()}-master@mittsure`;

        const existing = await User.findOne({ username: fullUsername });
        if (existing) return res.status(400).json({ success: false, message: 'Username exists' });

        const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789*#@";
        let plainPassword = "";
        for (let i = 0; i < 10; i++) plainPassword += chars.charAt(Math.floor(Math.random() * chars.length));

        const newUser = new User({
            username: fullUsername,
            password: plainPassword,
            type: 'MASTER',
            tempPlainPassword: plainPassword
        });

        await newUser.save();
        res.status(201).json({ success: true, data: newUser });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const toggleUserBlock = async (req, res) => {
    try {
        const { id } = req.params;
        const { isBlocked } = req.body;
        await User.findByIdAndUpdate(id, { isBlocked });
        res.json({ success: true, message: 'Status updated' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
}

module.exports = {
    getGlobalStats,
    getMasterUsers,
    createMasterUser,
    toggleUserBlock
};
