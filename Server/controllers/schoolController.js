// controllers/schoolController.js
const School = require('../models/School');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const { createTransport } = require('nodemailer');

// LOGIN SCHOOL
const loginSchool = async (req, res) => {
  try {
    if (!req.body || !req.body.username || !req.body.password) {
      return res.status(400).json({ success: false, message: 'Username and password required' });
    }
    const { username, password } = req.body;

    const school = await School.findOne({ username });
    if (!school) {
      return res.status(404).json({ success: false, message: 'Invalid credentials' });
    }

    if (school.status !== 'Approved') {
      return res.status(403).json({ success: false, message: 'Account not approved yet' });
    }

    // CHECK SESSION EXPIRATION
    const today = new Date();
    if (school.erpStatus === 'Inactive' || (school.sessionEndDate && today > school.sessionEndDate)) {
      if (school.erpStatus === 'Active') {
        school.erpStatus = 'Inactive';
        await school.save();
      }
      return res.status(403).json({
        success: false,
        message: 'Your school ERP session has expired. Please contact Superadmin for renewal.'
      });
    }

    const isMatch = await bcrypt.compare(password, school.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Invalid credentials' });
    }

    const payload = {
      schoolId: school._id,
      username: school.username,
      schoolName: school.schoolName,
      passwordResetRequired: school.passwordResetRequired
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET || 'secret_key_change_me', { expiresIn: '1d' });

    res.json({
      success: true,
      data: {
        token,
        school: {
          id: school._id,
          username: school.username,
          schoolName: school.schoolName,
          email: school.email
        }
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Nodemailer setup
const transporter = createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const generatePassword = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%&*';
  let password = '';
  for (let i = 0; i < 12; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
};

const generateUsername = (email) => {
  const prefix = email.split('@')[0].toLowerCase().replace(/[^a-z0-9]/g, '');
  const num = Math.floor(100 + Math.random() * 900);
  return `${prefix}${num}`;
};


// GET SCHOOLS BY STATUS (Filtered by SalesExecutive if provided)
const getSchoolsByStatus = async (req, res) => {
  try {
    const { status, salesExecutiveId } = req.query;
    let query = {};
    if (status) query.status = status;
    if (salesExecutiveId) query.salesExecutiveId = salesExecutiveId;

    const schools = await School.find(query).sort({ updatedAt: -1 });
    res.json({ success: true, data: schools });
  } catch (error) {
    console.error('Error fetching schools:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET PENDING SCHOOLS (Special for SuperAdmin)
const getPendingSchools = async (req, res) => {
  try {
    const schools = await School.find({ status: 'Pending' }).sort({ createdAt: -1 });
    res.json({ success: true, data: schools });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
}

// CREATE SCHOOL REQUEST
const createSchoolRequest = async (req, res) => {
  try {
    const {
      salesExecutive,
      salesExecutiveId,
      schoolName,
      state,
      district,
      address,
      email,
      contactNo,
      contactPerson,
      selectBoard,
      grade,
      strength,
      noOfStudents,
      tpg,
      talentBox,
      distributor,
      requestType,
      session
    } = req.body;

    const consentFile = req.files?.consentFile?.[0]?.filename;
    const loginFile = req.files?.loginFile?.[0]?.filename;

    if (!consentFile || !loginFile) {
      return res.status(400).json({ success: false, message: 'Files required' });
    }

    if (!session) {
      return res.status(400).json({ success: false, message: 'Session is required' });
    }

    // Calculate sessionEndDate (e.g., "2024-25" ends on March 31, 2025)
    let sessionEndDate;
    try {
      const years = session.split('-');
      const endYear = '20' + years[1];
      sessionEndDate = new Date(`${endYear}-03-31T00:00:00Z`);
    } catch (e) {
      return res.status(400).json({ success: false, message: 'Invalid session format' });
    }

    const existingSchool = await School.findOne({ email });
    if (existingSchool && requestType !== 'Renewal') {
      return res.status(400).json({ success: false, message: 'Email already exists' });
    }

    const newSchool = new School({
      salesExecutive,
      salesExecutiveId,
      schoolName,
      state,
      district,
      address,
      email: email.toLowerCase(),
      contactNo,
      contactPerson,
      selectBoard,
      grade,
      strength,
      noOfStudents,
      tpg: tpg === 'true' || tpg === true,
      talentBox: talentBox === 'true' || talentBox === true,
      distributor,
      consentFile,
      loginFile,
      requestType: requestType || 'New',
      status: 'Pending',
      session,
      sessionEndDate
    });

    await newSchool.save();
    res.status(201).json({ success: true, message: 'Request submitted!', data: newSchool });
  } catch (error) {
    console.error('Create error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// RENEW SCHOOL REQUEST
const renewSchool = async (req, res) => {
  try {
    const { schoolId, ...renewalData } = req.body;
    const originalSchool = await School.findById(schoolId);

    if (!originalSchool) return res.status(404).json({ success: false, message: 'School not found' });

    const consentFile = req.files?.consentFile?.[0]?.filename;
    const loginFile = req.files?.loginFile?.[0]?.filename;

    if (!consentFile || !loginFile) {
      return res.status(400).json({ success: false, message: 'Updated files required for renewal' });
    }

    originalSchool.status = 'Pending';
    originalSchool.requestType = 'Renewal';
    originalSchool.consentFile = consentFile;
    originalSchool.loginFile = loginFile;

    if (renewalData.session) {
      try {
        const years = renewalData.session.split('-');
        const endYear = '20' + years[1];
        originalSchool.sessionEndDate = new Date(`${endYear}-03-31T00:00:00Z`);
        originalSchool.erpStatus = 'Active'; // Reactivate on renewal request approval (though it's pending now)
      } catch (e) {
        return res.status(400).json({ success: false, message: 'Invalid session format' });
      }
    }

    Object.keys(renewalData).forEach(key => {
      if (renewalData[key] !== undefined) originalSchool[key] = renewalData[key];
    });

    await originalSchool.save();
    res.json({ success: true, message: 'Renewal request submitted!', data: originalSchool });
  } catch (error) {
    console.error('Renewal error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// RESUBMIT REJECTED SCHOOL
const resubmitSchool = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const school = await School.findById(id);
    if (!school) return res.status(404).json({ success: false, message: 'School not found' });

    const consentFile = req.files?.consentFile?.[0]?.filename;
    const loginFile = req.files?.loginFile?.[0]?.filename;

    if (consentFile) school.consentFile = consentFile;
    if (loginFile) school.loginFile = loginFile;

    Object.keys(updateData).forEach(key => {
      if (updateData[key] !== undefined) school[key] = updateData[key];
    });

    school.status = 'Pending';
    school.rejectionReason = undefined;
    school.actionDate = undefined;

    await school.save();
    res.json({ success: true, message: 'Request re-submitted successfully!', data: school });
  } catch (error) {
    console.error('Resubmit error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
}

// APPROVE SCHOOL
const approveSchool = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid School ID format' });
    }

    const school = await School.findById(id);

    if (!school || school.status !== 'Pending') {
      return res.status(400).json({ success: false, message: 'School not found or already processed' });
    }

    let plainPassword = '';
    if (school.requestType === 'New') {
      let username;
      let isUserUnique = false;
      let userAttempts = 0;

      while (!isUserUnique && userAttempts < 10) {
        username = generateUsername(school.email);
        if (userAttempts > 0) username += Math.floor(Math.random() * 10);
        const existing = await School.findOne({ username });
        if (!existing) isUserUnique = true;
        userAttempts++;
      }



      plainPassword = generatePassword();
      const hashedPassword = await bcrypt.hash(plainPassword, 12);

      school.username = username;
      school.password = hashedPassword;
      school.visiblePassword = plainPassword; // Added
      school.passwordResetRequired = true;
    }

    school.status = 'Approved';
    school.actionDate = new Date();

    try {
      await school.save();
    } catch (saveError) {
      console.error('DATABASE_SAVE_FAILURE:', saveError);
      return res.status(500).json({
        success: false,
        message: 'Database uniqueness violation or validation error',
        error: saveError.message
      });
    }

    // Notify by email
    try {
      await transporter.sendMail({
        from: `"Mittsure ERP" <${process.env.EMAIL_USER}>`,
        to: school.email,
        subject: `Your Mittsure ERP ${school.requestType} Request is Approved!`,
        html: `
              <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
                <h2 style="color: #004585;">Congratulations ${school.schoolName}!</h2>
                <p>Your onboarding request has been approved.</p>
                ${school.requestType === 'New' ? `
                <div style="background:#f4f4f4;padding:15px;border-radius:8px;margin:20px 0;">
                  <p><strong>Username:</strong> ${school.username}</p>
                  <p><strong>Password:</strong> <span style="font-weight:bold; color:#e67e22;">${plainPassword}</span></p>
                  <p><strong>School ID:</strong> <span style="font-weight:bold; color:#e67e22;">${school.schoolId}</span></p>
                  <p>Please reset your password on first login for security.</p>
                </div>` : '<p>You can continue using your existing credentials.</p>'}
                <p><a href="http://localhost:5173/login" style="background:#004585;color:white;padding:12px 24px;text-decoration:none;border-radius:6px;display:inline-block;">Login Now</a></p>
              </div>
            `,
      });
    } catch (mailError) {
      console.error('Mail Send Error:', mailError);
    }

    res.json({ success: true, message: 'Approved successfully!', data: school });
  } catch (error) {
    console.error('APPROVE_FATAL_ERROR:', error);
    res.status(500).json({
      success: false,
      message: 'Unexpected server error',
      error: error.message
    });
  }
};

// REJECT SCHOOL
const rejectSchool = async (req, res) => {
  try {
    const { id } = req.params;
    const { rejectionReason } = req.body;

    const school = await School.findById(id);
    if (!school || school.status !== 'Pending') {
      return res.status(400).json({ success: false, message: 'Invalid request' });
    }

    school.status = 'Rejected';
    school.rejectionReason = rejectionReason;
    school.actionDate = new Date();
    await school.save();

    await transporter.sendMail({
      from: `"Mittsure ERP" <${process.env.EMAIL_USER}>`,
      to: school.email,
      subject: 'Onboarding Request Update',
      html: `<p>Dear ${school.schoolName},</p><p>Your request was not approved.</p><p><strong>Reason:</strong> ${rejectionReason}</p>`,
    });

    res.json({ success: true, message: 'Rejected' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Rejection failed' });
  }
};

// GET ALL SCHOOLS (SuperAdmin)
const getAllSchools = async (req, res) => {
  try {
    const schools = await School.find({}).sort({ createdAt: -1 });
    res.json({ success: true, data: schools });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// UPDATE SCHOOL BY ADMIN (Manual reactivation/session change)
const updateSchoolByAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      schoolName,
      state,
      district,
      address,
      email,
      contactNo,
      contactPerson,
      selectBoard,
      grade,
      strength,
      noOfStudents,
      tpg,
      talentBox,
      distributor,
      session,
      erpStatus
    } = req.body;

    const school = await School.findById(id);
    if (!school) return res.status(404).json({ success: false, message: 'School not found' });

    // Update Basic Info
    if (schoolName) school.schoolName = schoolName;
    if (state) school.state = state;
    if (district) school.district = district;
    if (address) school.address = address;
    if (email) school.email = email.toLowerCase();
    if (contactNo) school.contactNo = contactNo;
    if (contactPerson) school.contactPerson = contactPerson;
    if (selectBoard) school.selectBoard = selectBoard;
    if (grade) school.grade = grade;
    if (strength) school.strength = strength;
    if (noOfStudents) school.noOfStudents = noOfStudents;
    if (tpg !== undefined) school.tpg = tpg;
    if (talentBox !== undefined) school.talentBox = talentBox;
    if (distributor) school.distributor = distributor;

    if (session) {
      school.session = session;
      try {
        const years = session.split('-');
        const endYear = '20' + years[1];
        school.sessionEndDate = new Date(`${endYear}-03-31T00:00:00Z`);
      } catch (e) {
        console.error("Session update error:", e);
      }
    }

    if (erpStatus) {
      school.erpStatus = erpStatus;
    }

    await school.save();
    res.json({ success: true, message: 'School updated successfully', data: school });
  } catch (error) {
    console.error('Update error:', error);
    res.status(500).json({ success: false, message: 'Update failed' });
  }
};

const createSchoolByAdmin = async (req, res) => {
  try {
    const {
      schoolName,
      state,
      district,
      address,
      email,
      contactNo,
      contactPerson,
      selectBoard,
      grade,
      strength,
      noOfStudents,
      tpg,
      talentBox,
      distributor,
      session
    } = req.body;

    if (!email || !schoolName || !session) {
      return res.status(400).json({ success: false, message: 'Email, School Name and Session are required' });
    }

    const existingSchool = await School.findOne({ email: email.toLowerCase() });
    if (existingSchool) {
      return res.status(400).json({ success: false, message: 'Email already exists' });
    }

    // Calculate sessionEndDate
    let sessionEndDate;
    try {
      const years = session.split('-');
      const endYear = '20' + years[1];
      sessionEndDate = new Date(`${endYear}-03-31T00:00:00Z`);
    } catch (e) {
      return res.status(400).json({ success: false, message: 'Invalid session format' });
    }

    // Generate Credentials
    let username = generateUsername(email);
    const plainPassword = generatePassword();
    const hashedPassword = await bcrypt.hash(plainPassword, 12);

    const consentFile = req.files?.consentFile?.[0]?.filename;
    const loginFile = req.files?.loginFile?.[0]?.filename;

    if (!consentFile || !loginFile) {
      return res.status(400).json({ success: false, message: 'Files (Consent & Login) are required' });
    }

    const newSchool = new School({
      schoolName,
      state,
      district,
      address,
      email: email.toLowerCase(),
      contactNo,
      contactPerson,
      selectBoard,
      grade,
      strength,
      noOfStudents,
      tpg: tpg === 'true' || tpg === true,
      talentBox: talentBox === 'true' || talentBox === true,
      distributor,
      consentFile,
      loginFile,
      session,
      sessionEndDate,
      status: 'Approved',
      actionDate: new Date(),
      username,
      password: hashedPassword,
      visiblePassword: plainPassword, // Added
      passwordResetRequired: true,
      salesExecutive: 'SuperAdmin',
      erpStatus: 'Active'
    });

    await newSchool.save();

    // Notify by email
    try {
      await transporter.sendMail({
        from: `"Mittsure ERP" <${process.env.EMAIL_USER}>`,
        to: newSchool.email,
        subject: `Your Mittsure ERP Access is Ready!`,
        html: `
              <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
                <h2 style="color: #004585;">Welcome ${newSchool.schoolName}!</h2>
                <p>An administrator has created your Mittsure ERP account. It is already approved and ready to use.</p>
                <div style="background:#f4f4f4;padding:15px;border-radius:8px;margin:20px 0;">
                  <p><strong>Username:</strong> ${newSchool.username}</p>
                  <p><strong>Password:</strong> <span style="font-weight:bold; color:#e67e22;">${plainPassword}</span></p>
                  <p><strong>School ID:</strong> <span style="font-weight:bold; color:#e67e22;">${newSchool.schoolId}</span></p>
                  <p>Please reset your password on first login for security.</p>
                </div>
                <p><a href="http://localhost:5173/login" style="background:#004585;color:white;padding:12px 24px;text-decoration:none;border-radius:6px;display:inline-block;">Login Now</a></p>
              </div>
            `,
      });
    } catch (mailError) {
      console.error('Mail Send Error:', mailError);
    }

    res.status(201).json({ success: true, message: 'School created and approved!', data: newSchool });
  } catch (error) {
    console.error('Admin create error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

const sendCredentialsEmail = async (req, res) => {
  try {
    const { id } = req.params;
    const school = await School.findById(id);

    if (!school) {
      return res.status(404).json({ success: false, message: 'School not found' });
    }

    let plainPassword = school.visiblePassword;
    let username = school.username;

    // If credentials don't exist, generate them
    if (!username || !plainPassword) {
      username = school.username || generateUsername(school.email);
      plainPassword = generatePassword();
      const hashedPassword = await bcrypt.hash(plainPassword, 12);

      school.username = username;
      school.password = hashedPassword;
      school.visiblePassword = plainPassword;
      school.passwordResetRequired = true;
      await school.save();
    }

    // Send Email
    await transporter.sendMail({
      from: `"Mittsure ERP" <${process.env.EMAIL_USER}>`,
      to: school.email,
      subject: `Your Mittsure ERP Login Credentials`,
      html: `
            <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
              <h2 style="color: #004585;">Hello ${school.schoolName}!</h2>
              <p>Here are your login credentials for the Mittsure ERP portal:</p>
              <div style="background:#f4f4f4;padding:15px;border-radius:8px;margin:20px 0;">
                <p><strong>Username:</strong> ${username}</p>
                <p><strong>Password:</strong> <span style="font-weight:bold; color:#e67e22;">${plainPassword}</span></p>
                <p><strong>School ID:</strong> <span style="font-weight:bold; color:#e67e22;">${school.schoolId}</span></p>
                <p>Please reset your password after logging in for security.</p>
              </div>
              <p><a href="http://localhost:5173/login" style="background:#004585;color:white;padding:12px 24px;text-decoration:none;border-radius:6px;display:inline-block;">Login Now</a></p>
            </div>
          `,
    });

    res.json({ success: true, message: 'Credentials sent successfully via email!' });
  } catch (error) {
    console.error('Send Credentials Error:', error);
    res.status(500).json({ success: false, message: 'Failed to send credentials' });
  }
};

module.exports = {
  createSchoolRequest,
  getSchoolsByStatus,
  getPendingSchools,
  getAllSchools,
  updateSchoolByAdmin,
  createSchoolByAdmin,
  approveSchool,
  rejectSchool,
  loginSchool,
  renewSchool,
  resubmitSchool,
  sendCredentialsEmail
};
