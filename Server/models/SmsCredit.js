const mongoose = require('mongoose');

const smsCreditSchema = new mongoose.Schema({
  schoolId: {
    type: String,
    required: true,
    index: true
  },
  transactionType: {
    type: String,
    enum: ['purchase', 'usage', 'refund'],
    required: true
  },
  credits: {
    type: Number,
    required: true // Positive for purchase/add, negative for usage
  },
  balanceBefore: {
    type: Number,
    required: true
  },
  balanceAfter: {
    type: Number,
    required: true
  },
  amount: {
    type: Number, // Amount paid for purchase, 0 for usage
    default: 0
  },
  paymentMethod: {
    type: String,
    enum: ['online', 'bank_transfer', 'cash', 'credit_card'],
    required: function() {
      return this.transactionType === 'purchase';
    }
  },
  transactionId: {
    type: String, // External payment gateway transaction ID
    sparse: true
  },
  smsId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Sms',
    required: function() {
      return this.transactionType === 'usage';
    }
  },
  description: {
    type: String,
    required: true
  },
  processedBy: {
    type: String, // User who processed the transaction
    required: true
  }
}, {
  timestamps: true
});

// Index for efficient queries
smsCreditSchema.index({ schoolId: 1, createdAt: -1 });

module.exports = mongoose.model('SmsCredit', smsCreditSchema);
