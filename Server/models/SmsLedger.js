const mongoose = require('mongoose');

const smsLedgerSchema = new mongoose.Schema({
    schoolId: { type: String, required: true },
    date: { type: Date, default: Date.now },
    description: { type: String, required: true },
    credit: { type: Number, default: 0 }, // SMS added
    debit: { type: Number, default: 0 },  // SMS used
}, { timestamps: true });

module.exports = mongoose.model('SmsLedger', smsLedgerSchema);
