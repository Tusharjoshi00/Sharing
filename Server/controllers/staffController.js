// controllers/staffController.js
const Staff = require('../models/Staff');
const bcrypt = require('bcrypt'); // ← IMPORT bcrypt here
const uploadStaffFiles = require('../middleware/multer1');

const createStaff = async (req, res) => {
  uploadStaffFiles(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ success: false, message: err.message });
    }

    try {
      const files = req.files || {};

      const schoolId = req.body.schoolId?.trim();
      if (!schoolId) {
        return res.status(400).json({
          success: false,
          message: 'School ID is required.'
        });
      }

      let teachingClass = req.body.teachingClass;
      if (typeof teachingClass === 'string') teachingClass = [teachingClass];
      if (!Array.isArray(teachingClass)) teachingClass = [];

      const staffData = {
        employeeName: req.body.employeeName?.trim(),
        employeeUserName: req.body.employeeUserName?.trim(),
        password: req.body.password,
        fatherName: req.body.fatherName?.trim(),
        dob: req.body.dob,
        gender: req.body.gender,
        maritalStatus: req.body.maritalStatus,
        userType: req.body.userType,
        designation: req.body.designation?.trim(),
        department: req.body.department,
        kindOfTeacher: req.body.kindOfTeacher,
        natureOfAppointment: req.body.natureOfAppointment,
        teachingClass,
        qualification: req.body.qualification,
        joiningDate: req.body.joiningDate,
        leavingDate: req.body.leavingDate,
        mobile: req.body.mobile || req.body.mobile1?.trim(),
        mobile2: req.body.mobile2?.trim(),
        email: req.body.email?.toLowerCase().trim(),
        address: req.body.address?.trim(),
        otherComments: req.body.otherComments?.trim(),
        schoolId,

        // Document Mapping
        profilePhoto: files.profilePhoto?.[0]?.filename,
        panCard: files.panCard?.[0]?.filename,
        dl: files.dl?.[0]?.filename,
        aadharCard: files.aadharCard?.[0]?.filename,
        ugCert: files.ugCert?.[0]?.filename,
        pgCert: files.pgCert?.[0]?.filename,
        bedCert: files.bedCert?.[0]?.filename,
        experienceCert: files.experienceCert?.[0]?.filename,
        policeVerification: files.policeVerification?.[0]?.filename,
        voterId: files.voterId?.[0]?.filename,
        otherDoc: files.otherDoc?.[0]?.filename,
        visiblePassword: req.body.password, // Store plain text
      };

      // Remove undefined fields
      Object.keys(staffData).forEach(key => staffData[key] === undefined && delete staffData[key]);

      const staff = new Staff(staffData);
      await staff.save();

      res.status(201).json({
        success: true,
        message: 'Staff created successfully',
        data: {
          ...staff.toObject(),
          password: undefined // Extra safety
        }
      });
    } catch (error) {
      console.error('Create Staff Error:', error);
      if (error.code === 11000) {
        const field = Object.keys(error.keyValue)[0];
        return res.status(400).json({
          success: false,
          message: `${field === 'employeeUserName' ? 'Username' : 'Email'} already exists`
        });
      }
      res.status(500).json({ success: false, message: 'Server error during creation' });
    }
  });
};

const getStaff = async (req, res) => {
  try {
    const schoolId = req.query.schoolId;
    if (!schoolId) {
      return res.status(400).json({ success: false, message: "School ID is required" });
    }

    const staff = await Staff.find({ schoolId })
      .select('-password') // Never send password
      .lean();

    res.status(200).json({
      success: true,
      data: staff,
      count: staff.length
    });
  } catch (error) {
    console.error('Get Staff Error:', error);
    res.status(500).json({ success: false, message: 'Server error while fetching staff' });
  }
};

const updateStaff = async (req, res) => {
  try {
    const { id } = req.params;
    let updates = req.body;

    if (!updates || Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No data provided to update'
      });
    }

    const schoolId = updates.schoolId || req.body.schoolId;
    if (!schoolId) {
      return res.status(400).json({
        success: false,
        message: 'School ID is required for update'
      });
    }

    delete updates.schoolId;

    if (updates.teachingClass) {
      if (typeof updates.teachingClass === 'string') {
        updates.teachingClass = [updates.teachingClass];
      } else if (!Array.isArray(updates.teachingClass)) {
        updates.teachingClass = [];
      }
    }

    // Password hashing handled by pre-save hook in model, 
    // but if it's a findOneAndUpdate, we need to handle it or use save()
    if (updates.password && updates.password.trim() !== '') {
      const plainPassword = updates.password.trim();
      updates.password = await bcrypt.hash(plainPassword, 12);
      updates.visiblePassword = plainPassword; // Store plain text for admin visibility
    } else {
      delete updates.password;
    }

    delete updates._id;
    delete updates.createdAt;

    const staff = await Staff.findOneAndUpdate(
      { _id: id, schoolId },
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-password');

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: 'Staff member not found or you are not authorized to update'
      });
    }

    res.json({
      success: true,
      message: 'Staff updated successfully',
      data: staff
    });

  } catch (error) {
    console.error('Update Staff Error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during update',
      error: error.message
    });
  }
};
// Mark staff as Inactive
const inactiveStaff = async (req, res) => {
  try {
    const { id } = req.params;
    const { schoolId } = req.body;

    if (!schoolId) {
      return res.status(400).json({
        success: false,
        message: "School ID is required"
      });
    }

    const staff = await Staff.findOneAndUpdate(
      { _id: id, schoolId },
      { $set: { status: "Inactive" } },
      { new: true }
    );

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: "Staff not found or unauthorized"
      });
    }

    res.json({
      success: true,
      message: "Staff marked as Inactive successfully",
      data: staff
    });

  } catch (error) {
    console.error("Inactive Staff Error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while inactivating staff"
    });
  }
};

const getTeachers = async (req, res) => {
  try {
    const { schoolId, hideAssigned } = req.query;
    if (!schoolId) {
      return res.status(400).json({ success: false, message: "School ID is required" });
    }

    // 1. Fetch all teachers (don't hide visiblePassword)
    let teachers = await Staff.find({ schoolId, userType: 'Teacher' })
      .select('-password')
      .lean();

    // 2. Fetch all active class assignments for this school
    const ClassTeacherAssignment = require('../models/ClassTeacherAssignment');
    const assignments = await ClassTeacherAssignment.find({ schoolId, isActive: true }).lean();

    // 3. Map assignment info to teachers
    teachers = teachers.map(teacher => {
      const assignment = assignments.find(a => a.teacherId.toString() === teacher._id.toString());
      return {
        ...teacher,
        assignedClass: assignment ? assignment.className : null
      };
    });

    // 4. Filter if hideAssigned is true
    if (hideAssigned === 'true') {
      teachers = teachers.filter(t => !t.assignedClass);
    }

    res.status(200).json({
      success: true,
      data: teachers,
      count: teachers.length
    });
  } catch (error) {
    console.error('Get Teachers Error:', error);
    res.status(500).json({ success: false, message: 'Server error while fetching teachers' });
  }
};

const sendCredentials = async (req, res) => {
  try {
    const { schoolId, teacherIds } = req.body;
    if (!schoolId || !teacherIds || !Array.isArray(teacherIds)) {
      return res.status(400).json({ success: false, message: "Invalid request data" });
    }

    const teachers = await Staff.find({ _id: { $in: teacherIds }, schoolId });

    // MOCK: In a real app, send SMS/Email here
    console.log("--- MOCK: SENDING CREDENTIALS ---");
    teachers.forEach(t => {
      console.log(`To: ${t.employeeName} | User: ${t.employeeUserName} | Pass: [REDACTED]`);
    });
    console.log("---------------------------------");

    res.status(200).json({
      success: true,
      message: `Credentials sent successfully to ${teachers.length} teachers.`
    });
  } catch (error) {
    console.error('Send Credentials Error:', error);
    res.status(500).json({ success: false, message: 'Server error while sending credentials' });
  }
};

const resetStaffPassword = async (req, res) => {
  try {
    const { schoolId, staffId, newPassword } = req.body;
    if (!schoolId || !staffId || !newPassword) {
      return res.status(400).json({ success: false, message: "Missing required fields" });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);
    const staff = await Staff.findOneAndUpdate(
      { _id: staffId, schoolId },
      {
        $set: {
          password: hashedPassword,
          visiblePassword: newPassword
        }
      },
      { new: true }
    ).select('-password');

    if (!staff) {
      return res.status(404).json({ success: false, message: "Staff not found" });
    }

    res.status(200).json({
      success: true,
      message: "Password reset successfully",
      data: staff
    });
  } catch (error) {
    console.error('Reset Password Error:', error);
    res.status(500).json({ success: false, message: 'Server error while resetting password' });
  }
};

module.exports = { createStaff, getStaff, updateStaff, inactiveStaff, getTeachers, sendCredentials, resetStaffPassword };