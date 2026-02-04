const jwt = require('jsonwebtoken');
const User = require('../models/User');
const School = require('../models/School');
const SalesExecutive = require('../models/SalesExecutive');
const Student = require('../models/StudentDetail');

// Unified Login Handler
exports.login = async (req, res) => {
    try {
        const { username, password, role } = req.body;

        if (!username || !password || !role) {
            return res.status(400).json({ success: false, message: 'Username, password, and role are required' });
        }

        let user;
        let payload;
        let userData;

        switch (role.toUpperCase()) {
            case 'SUPERADMIN':
                // Check against User collection with type ADMIN
                user = await User.findOne({ username: username.toLowerCase(), type: 'ADMIN' });
                if (!user) return res.status(401).json({ success: false, message: 'Invalid SuperAdmin credentials' });

                const isMatchAdmin = await user.comparePassword(password);
                if (!isMatchAdmin) return res.status(401).json({ success: false, message: 'Invalid credentials' });

                payload = { id: user._id, role: 'SUPERADMIN', username: user.username };
                userData = { id: user._id, username: user.username, role: 'SUPERADMIN' };
                break;

            case 'SCHOOL':
                // 1. Try to find a School
                user = await School.findOne({ username });

                if (user) {
                    if (user.status !== 'Approved') return res.status(403).json({ success: false, message: 'School not approved' });

                    const bcrypt = require('bcrypt');
                    const matchSchool = await bcrypt.compare(password, user.password);
                    if (!matchSchool) return res.status(401).json({ success: false, message: 'Invalid credentials' });

                    payload = { id: user._id, schoolId: user._id, role: 'SCHOOL', username: user.username, schoolName: user.schoolName };
                    userData = { id: user._id, username: user.username, role: 'SCHOOL', schoolName: user.schoolName };
                } else {
                    // 2. If not a school, check if it's a MASTER user from User collection
                    const masterUser = await User.findOne({ username: username.toLowerCase(), type: 'MASTER' });
                    if (!masterUser) return res.status(401).json({ success: false, message: 'Invalid credentials' });
                    if (masterUser.isBlocked) return res.status(403).json({ success: false, message: 'Master account is blocked' });

                    const isMatchMaster = await masterUser.comparePassword(password);
                    if (!isMatchMaster) return res.status(401).json({ success: false, message: 'Invalid credentials' });

                    // For Master user logging into school panel, we might need a default schoolId or a way to select one.
                    // But usually, master users are "Super Administrators" who can enter any school.
                    // For now, let's treat them as global admins.
                    payload = { id: masterUser._id, role: 'MASTER', username: masterUser.username };
                    userData = { id: masterUser._id, username: masterUser.username, role: 'MASTER', name: 'Master Admin' };
                }
                break;

            case 'SALES':
                user = await SalesExecutive.findOne({ username: username.toLowerCase() });
                if (!user) return res.status(401).json({ success: false, message: 'Sales Executive not found' });
                if (!user.isActive) return res.status(403).json({ success: false, message: 'Account blocked' });

                const isMatchSales = await user.comparePassword(password);
                if (!isMatchSales) return res.status(401).json({ success: false, message: 'Invalid credentials' });

                payload = { id: user._id, role: 'SALES', username: user.username };
                userData = { id: user._id, username: user.username, role: 'SALES', name: user.name };
                break;

            case 'STUDENT':
                user = await Student.findOne({ 'basic.admissionNo': username });
                if (!user) return res.status(401).json({ success: false, message: 'Student not found' });

                const isMatchStudent = await user.comparePassword(password);
                if (!isMatchStudent) return res.status(401).json({ success: false, message: 'Invalid credentials' });

                payload = { id: user._id, role: 'STUDENT', admissionNo: user.basic.admissionNo, schoolId: user.schoolId };
                userData = { id: user._id, username: user.basic.admissionNo, role: 'STUDENT', name: user.basic.name, schoolId: user.schoolId };
                break;

            case 'TEACHER':
                const Staff = require('../models/Staff');
                const ClassTeacherAssignment = require('../models/ClassTeacherAssignment');
                const Permission = require('../models/Permission');

                // Find staff by username only (employeeUserName is unique globally)
                // schoolId is not sent from frontend during login, so we search by username only
                // Use case-insensitive search for better UX
                user = await Staff.findOne({ 
                    employeeUserName: { $regex: new RegExp(`^${username.trim()}$`, 'i') }
                });
                if (!user) return res.status(401).json({ success: false, message: 'Teacher not found' });
                
                // Check if staff is active
                if (user.status !== 'Active') return res.status(403).json({ success: false, message: 'Account is inactive' });

                const bcrypt = require('bcrypt');
                const isMatchTeacher = await bcrypt.compare(password, user.password);
                if (!isMatchTeacher) return res.status(401).json({ success: false, message: 'Invalid credentials' });

                // Determine precise role: Class Teacher or Subject Teacher
                const assignment = await ClassTeacherAssignment.findOne({ teacherId: user._id, isActive: true });
                const finalRole = assignment ? 'Class Teacher' : 'Subject Teacher';

                // Fetch Permissions for this role
                const permissions = await Permission.findOne({ schoolId: user.schoolId, role: finalRole });

                payload = { id: user._id, schoolId: user.schoolId, role: finalRole, username: user.employeeUserName };
                userData = {
                    id: user._id,
                    username: user.employeeUserName,
                    role: finalRole,
                    name: user.employeeName,
                    schoolId: user.schoolId,
                    permissions: permissions ? permissions.modules : []
                };
                break;

            default:
                return res.status(400).json({ success: false, message: 'Invalid role specified' });
        }

        const token = jwt.sign(payload, process.env.JWT_SECRET || 'secret_key_change_me', { expiresIn: '2h' });

        res.json({
            success: true,
            message: 'Login successful',
            token,
            user: userData
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Verify Token and return user data
exports.verifyToken = async (req, res) => {
    try {
        // req.user is already populated by auth middleware
        res.json({
            success: true,
            user: {
                id: req.user.id || req.user.schoolId,
                username: req.user.username,
                role: req.user.role,
                schoolName: req.user.schoolName
            }
        });
    } catch (error) {
        console.error('Verify error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
