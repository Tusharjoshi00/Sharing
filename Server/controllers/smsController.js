const axios = require('axios');
const mongoose = require('mongoose');
const SmsHistory = require('../models/SmsHistory');
const SmsLedger = require('../models/SmsLedger');
const StudentDetail = require('../models/StudentDetail');
const Staff = require('../models/Staff');

const SMS_AUTH_KEY = process.env.SMS_AUTH_KEY;
const SMS_API_URL = "https://sms.bulksmsserviceproviders.com/api/send/sms";

/**
 * Calculate SMS credits based on standard 160 char limit
 */
const calculateSmsCredits = (message) => {
  if (!message) return 0;
  return Math.ceil(message.length / 160);
};

// Send SMS Controller
exports.sendSms = async (req, res) => {
  try {
    const {
      schoolId,
      recipients: initialRecipients, // Rename for resolution
      message,
      recipientType, // 'INDIVIDUAL', 'CLASS', 'GROUP', 'MOBILE'
      templateId,
      senderId, // Optional: sent if template chosen
      roles // Optional: sent if type is GROUP
    } = req.body;

    if (!schoolId || !message) {
      return res.status(400).json({ success: false, message: "Missing required fields" });
    }

    let recipients = [...(initialRecipients || [])];

    // RESOLVE ROLES FOR BROADCAST
    if (recipientType === 'GROUP' && Array.isArray(roles) && roles.length > 0) {
      if (!mongoose.Types.ObjectId.isValid(schoolId)) {
        return res.status(400).json({ success: false, message: "Invalid School ID format" });
      }
      const schoolObjectId = new mongoose.Types.ObjectId(schoolId);

      // 1. Fetch Students if role selected
      if (roles.includes('STUDENT')) {
        const students = await StudentDetail.find({
          schoolId: schoolObjectId,
          status: { $in: [/active/i, null, undefined] }
        }).lean();

        students.forEach(s => {
          const mobile =
            s.parents?.father?.mobile ||
            s.basic?.fatherMobile ||
            s.parents?.mother?.mobile ||
            s.parents?.guardian?.mobile ||
            s.guardians?.father?.phone ||
            s.basic?.mobile;

          if (mobile) {
            const cleanMobile = mobile.toString().replace(/\D/g, '').slice(-10);
            if (cleanMobile.length === 10) {
              recipients.push({ name: s.basic?.firstName || 'Student', mobile: cleanMobile });
            }
          }
        });
      }

      // 2. Fetch Staff for other roles
      const staffRoles = roles.filter(r => r !== 'STUDENT');
      if (staffRoles.length > 0) {
        const dbRoles = staffRoles.map(r => r === 'ACCOUNTANT' ? 'Accounts' : r);

        const staff = await Staff.find({
          schoolId: schoolObjectId,
          userType: { $in: dbRoles.map(r => new RegExp(`^${r}$`, 'i')) }
        }).lean();

        staff.forEach(s => {
          if (s.mobile) {
            const cleanMobile = s.mobile.toString().replace(/\D/g, '').slice(-10);
            if (cleanMobile.length === 10) {
              recipients.push({ name: s.employeeName, mobile: cleanMobile });
            }
          }
        });
      }

      // Remove duplicates
      recipients = Array.from(new Map(recipients.map(r => [r.mobile, r])).values());
    }

    if (recipients.length === 0) {
      return res.status(400).json({ success: false, message: "No recipients found for this broadcast. Please check student/staff mobile numbers." });
    }

    const creditsPerMsg = calculateSmsCredits(message);
    const totalCreditsRequired = recipients.length * creditsPerMsg;

    console.log(`Starting dispatch for ${recipients.length} recipients...`);

    let sentCount = 0;
    let failCount = 0;
    const finalRecipientsLog = [];

    // INDIVIDUAL DISPATCH LOOP (Mirroring Direct Number flow for reliability)
    for (const rec of recipients) {
      const cleanMobile = rec.mobile.replace(/\D/g, '');
      if (cleanMobile.length !== 10) {
        failCount++;
        finalRecipientsLog.push({ name: rec.name, mobile: rec.mobile, status: 'INVALID_NUMBER' });
        continue;
      }

      const payload = {
        campaign_name: "School ERP SMS",
        auth_key: SMS_AUTH_KEY || "10e2527f282889eb9402c16d19360558",
        receivers: "91" + cleanMobile,
        sender: "MITTSU",
        route: "TR",
        message: {
          msgdata: message,
          Template_ID: templateId || "1207161475285294256",
          coding: "1"
        },
        scheduleTime: ""
      };

      try {
        const apiResponse = await axios.post(SMS_API_URL, payload, {
          headers: { 'Content-Type': 'application/json', 'User-Agent': 'NodeJS/1.0' },
          timeout: 10000
        });

        const isOk = apiResponse.data?.status?.toLowerCase() === "success" ||
          (apiResponse.data?.message || "").toLowerCase().includes("successfully");

        if (isOk) {
          sentCount++;
          finalRecipientsLog.push({ name: rec.name, mobile: rec.mobile, status: 'SENT' });
        } else {
          failCount++;
          finalRecipientsLog.push({ name: rec.name, mobile: rec.mobile, status: 'REJECTED_BY_PROVIDER', detail: apiResponse.data });
        }
      } catch (err) {
        failCount++;
        finalRecipientsLog.push({ name: rec.name, mobile: rec.mobile, status: 'API_ERROR', detail: err.message });
      }
    }

    // 2. Save to History
    const history = await SmsHistory.create({
      schoolId,
      message,
      recipientType,
      studentCount: recipients.length,
      msgCount: sentCount * creditsPerMsg,
      recipients: finalRecipientsLog,
      date: new Date()
    });

    if (sentCount === 0 && recipients.length > 0) {
      return res.status(502).json({
        success: false,
        message: "All dispatches failed. Check provider logs or credentials.",
        logs: finalRecipientsLog.slice(0, 5) // Send first few fails for context
      });
    }

    res.json({
      success: true,
      message: `Dispatch Summary: ${sentCount} Sent, ${failCount} Failed.`,
      historyId: history._id
    });

  } catch (error) {
    console.error("SMS Backend FATAL Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Internal Server error during SMS dispatch",
      error: error.message
    });
  }
};

// Get Ledger/Balance
exports.getSmsLedger = async (req, res) => {
  try {
    const { schoolId } = req.params;
    const ledger = await SmsLedger.find({ schoolId }).sort({ date: -1 });

    const totalCredit = ledger.reduce((sum, item) => sum + item.credit, 0);
    const totalDebit = ledger.reduce((sum, item) => sum + item.debit, 0);

    res.json({
      success: true,
      ledger,
      summary: {
        totalCredit,
        totalDebit,
        balance: totalCredit - totalDebit
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get History
exports.getSmsHistory = async (req, res) => {
  try {
    const { schoolId } = req.params;
    const history = await SmsHistory.find({ schoolId }).sort({ date: -1 });
    res.json({ success: true, history });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Add SMS Credits (Super Admin usage)
exports.addSmsCredits = async (req, res) => {
  try {
    const { schoolId, credits, description } = req.body;
    await SmsLedger.create({
      schoolId,
      credit: parseInt(credits),
      debit: 0,
      description: description || "Credits Added manually",
      date: new Date()
    });
    res.json({ success: true, message: "Credits added successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Search Potential Recipients (Students + Staff)
exports.searchRecipients = async (req, res) => {
  try {
    const { schoolId, q } = req.query;
    if (!schoolId || !q) return res.json({ success: true, results: [] });

    const schoolObjectId = new mongoose.Types.ObjectId(schoolId);
    const searchRegex = new RegExp(q, 'i');

    // Search Students using baseName from Class records if possible
    // For now, doing a find and then we could populate, but let's do it simply
    const students = await StudentDetail.find({
      schoolId: schoolObjectId,
      status: /active/i,
      $or: [
        { 'basic.firstName': searchRegex },
        { 'basic.lastName': searchRegex },
        { 'basic.admissionNo': searchRegex },
        { 'basic.name': searchRegex }
      ]
    }).limit(15).lean();

    // Search Staff
    const staff = await Staff.find({
      schoolId: schoolObjectId,
      status: /active/i,
      $or: [
        { employeeName: searchRegex },
        { employeeUserName: searchRegex },
        { designation: searchRegex }
      ]
    }).limit(10).lean();

    const formattedResults = [
      ...students.map(s => ({
        id: s._id,
        name: s.basic.name || `${s.basic.firstName} ${s.basic.lastName || ''}`.trim(),
        mobile: s.parents?.father?.mobile || s.parents?.mother?.mobile || s.basic.mobile,
        type: 'Student',
        subText: `Adm: ${s.basic.admissionNo} | Class: ${s.basic.class}`
      })),
      ...staff.map(s => ({
        id: s._id,
        name: s.employeeName,
        mobile: s.mobile,
        type: 'Staff',
        subText: `${s.userType} | ${s.designation || ''}`
      }))
    ].filter(r => r.mobile);

    res.json({ success: true, results: formattedResults });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get Live Broadcast Counts
exports.getBroadcastCounts = async (req, res) => {
  try {
    const { schoolId } = req.params;
    const schoolObjectId = new mongoose.Types.ObjectId(schoolId);

    const studentCount = await StudentDetail.countDocuments({ schoolId: schoolObjectId, status: 'active' });

    // Count staff by userType
    const staffAgg = await Staff.aggregate([
      { $match: { schoolId: schoolObjectId, status: { $ne: 'Inactive' } } },
      { $group: { _id: "$userType", count: { $sum: 1 } } }
    ]);

    const counts = {
      ALL: studentCount,
      STUDENT: studentCount,
    };

    // Standardized mapping to match Frontend ROLES
    const roleMapping = {
      'TEACHER': 'TEACHER',
      'ADMIN': 'ADMIN',
      'PRINCIPAL': 'PRINCIPAL',
      'ACCOUNTS': 'ACCOUNTANT',
      'DRIVER': 'DRIVER',
      'LIBRARIAN': 'LIBRARIAN'
    };

    staffAgg.forEach(s => {
      const upCaseType = s._id?.toUpperCase();
      const targetKey = roleMapping[upCaseType] || upCaseType;
      counts[targetKey] = (counts[targetKey] || 0) + s.count;
      counts.ALL += s.count;
    });

    res.json({ success: true, counts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Find Recipient by Mobile (Institutional Check)
exports.findByMobile = async (req, res) => {
  try {
    const { schoolId, mobile } = req.query;
    if (!schoolId || !mobile) return res.json({ success: false });

    const schoolObjectId = new mongoose.Types.ObjectId(schoolId);

    // Check Students
    const student = await StudentDetail.findOne({
      schoolId: schoolObjectId,
      status: 'active',
      $or: [
        { 'basic.mobile': mobile },
        { 'parents.father.mobile': mobile },
        { 'parents.mother.mobile': mobile }
      ]
    }).lean();

    if (student) {
      return res.json({
        success: true,
        match: {
          name: `${student.basic.firstName} ${student.basic.lastName || ''}`.trim(),
          type: 'Student',
          details: `Class ${student.basic.class}`
        }
      });
    }

    // Check Staff
    const staff = await Staff.findOne({
      schoolId: schoolObjectId,
      status: { $ne: 'Inactive' },
      mobile: mobile
    }).lean();

    if (staff) {
      return res.json({
        success: true,
        match: {
          name: staff.employeeName,
          type: 'Staff',
          details: staff.userType
        }
      });
    }

    res.json({ success: true, match: null });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
// Get Students for a specific class (simplified for SMS select)
exports.getStudentsForSms = async (req, res) => {
  try {
    const { schoolId, classId } = req.query;
    if (!schoolId || !classId) return res.json({ success: false, students: [] });

    const schoolObjectId = new mongoose.Types.ObjectId(schoolId);

    const students = await StudentDetail.find({
      schoolId: schoolObjectId,
      'basic.class': classId,
      status: /active/i
    }).select('basic.firstName basic.lastName basic.mobile parents.father.mobile parents.mother.mobile basic.admissionNo').lean();

    res.json({ success: true, students });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
