const mongoose = require('mongoose');

const smsHistorySchema = new mongoose.Schema({
    schoolId: { type: String, required: true },
    message: { type: String, required: true },
    recipientType: { type: String, required: true }, // e.g., 'GROUP', 'INDIVIDUAL', 'CLASS'
    studentCount: { type: Number, default: 0 },
    msgCount: { type: Number, default: 0 }, // SMS credits used
    recipients: [{
        name: String,
        mobile: String,
        status: { type: String, default: 'SENT' }
    }],
    date: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('SmsHistory', smsHistorySchema);
