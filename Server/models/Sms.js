const mongoose = require('mongoose');

const smsSchema = new mongoose.Schema({
  schoolId: {
    type: String,
    required: true,
    index: true
  },
  recipients: [{
    phone: {
      type: String,
      required: true
    },
    name: {
      type: String,
      required: true
    },
    status: {
      type: String,
      enum: ['pending', 'sent', 'delivered', 'failed'],
      default: 'pending'
    },
    deliveryId: {
      type: String
    },
    deliveredAt: {
      type: Date
    }
  }],
  message: {
    type: String,
    required: true,
    maxlength: 160 // Standard SMS length
  },
  messageType: {
    type: String,
    enum: ['promotional', 'transactional', 'otp'],
    default: 'promotional'
  },
  senderId: {
    type: String,
    default: 'SCHOOL'
  },
  totalRecipients: {
    type: Number,
    required: true
  },
  creditsUsed: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed'],
    default: 'pending'
  },
  sentAt: {
    type: Date
  },
  completedAt: {
    type: Date
  },
  gatewayResponse: {
    type: mongoose.Schema.Types.Mixed // Store gateway API response
  },
  errorMessage: {
    type: String
  }
}, {
  timestamps: true
});

// Index for efficient queries
smsSchema.index({ schoolId: 1, createdAt: -1 });
smsSchema.index({ 'recipients.status': 1 });

module.exports = mongoose.model('Sms', smsSchema);
