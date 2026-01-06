// server/models/GiftVoucher.js
const mongoose = require('mongoose');

const giftVoucherSchema = new mongoose.Schema({
  // Voucher Details
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true
  },
  amount: {
    type: Number,
    required: true,
    min: [10, 'Minimum voucher amount is $10'],
    max: [1000, 'Maximum voucher amount is $1000']
  },
  currency: {
    type: String,
    default: 'USD',
    enum: ['USD', 'EUR', 'GBP']
  },
  
  // Design
  design: {
    id: Number,
    name: String,
    bgColor: String,
    textColor: String
  },
  
  // Recipient & Sender Info
  recipientName: {
    type: String,
    required: true,
    trim: true
  },
  recipientEmail: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  senderName: {
    type: String,
    required: true,
    trim: true
  },
  senderEmail: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  personalMessage: {
    type: String,
    maxlength: [500, 'Message cannot exceed 500 characters']
  },
  
  // Delivery & Usage
  purchaseDate: {
    type: Date,
    default: Date.now
  },
  deliveryDate: {
    type: Date,
    default: Date.now
  },
  expiryDate: {
    type: Date,
    required: true
  },
  
  // Status
  status: {
    type: String,
    enum: ['pending', 'delivered', 'redeemed', 'expired', 'cancelled'],
    default: 'pending'
  },
  
  // Usage Tracking
  remainingAmount: {
    type: Number,
    required: true
  },
  redemptions: [{
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order'
    },
    amount: Number,
    date: {
      type: Date,
      default: Date.now
    },
    description: String
  }],
  
  // Payment Info
  paymentIntentId: String,
  paymentStatus: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded'],
    default: 'pending'
  },
  
  // Metadata
  metadata: {
    source: {
      type: String,
      default: 'web'
    },
    userAgent: String,
    ipAddress: String
  }
}, {
  timestamps: true
});

// Generate unique voucher code
giftVoucherSchema.pre('save', async function(next) {
  if (!this.code) {
    this.code = await generateUniqueCode();
  }
  
  // Set expiry date (12 months from purchase)
  if (!this.expiryDate) {
    this.expiryDate = new Date();
    this.expiryDate.setFullYear(this.expiryDate.getFullYear() + 1);
  }
  
  // Initialize remaining amount
  if (!this.remainingAmount) {
    this.remainingAmount = this.amount;
  }
  
  next();
});

// Generate unique voucher code
async function generateUniqueCode() {
  let code;
  let isUnique = false;
  
  while (!isUnique) {
    // Generate 8-character code: SF + 6 random alphanumeric characters
    const randomPart = Math.random().toString(36).substring(2, 8).toUpperCase();
    code = `SF${randomPart}`;
    
    // Check if code already exists
    const existing = await mongoose.model('GiftVoucher').findOne({ code });
    if (!existing) {
      isUnique = true;
    }
  }
  
  return code;
}

// Instance methods
giftVoucherSchema.methods.redeem = function(amount, orderId = null, description = '') {
  if (this.status !== 'delivered') {
    throw new Error('Voucher is not available for redemption');
  }
  
  if (this.expiryDate < new Date()) {
    this.status = 'expired';
    throw new Error('Voucher has expired');
  }
  
  if (amount > this.remainingAmount) {
    throw new Error(`Insufficient voucher balance. Remaining: $${this.remainingAmount}`);
  }
  
  // Add redemption record
  this.redemptions.push({
    orderId,
    amount,
    description: description || `Redeemed $${amount}`
  });
  
  // Update remaining amount
  this.remainingAmount -= amount;
  
  // Mark as redeemed if fully used
  if (this.remainingAmount === 0) {
    this.status = 'redeemed';
  }
  
  return this.save();
};

giftVoucherSchema.methods.cancel = function() {
  if (this.status === 'redeemed') {
    throw new Error('Cannot cancel a redeemed voucher');
  }
  
  this.status = 'cancelled';
  return this.save();
};

giftVoucherSchema.methods.isValid = function() {
  return this.status === 'delivered' && 
         this.expiryDate > new Date() && 
         this.remainingAmount > 0;
};

// Static methods
giftVoucherSchema.statics.findByCode = function(code) {
  return this.findOne({ 
    code: code.toUpperCase(),
    status: { $ne: 'cancelled' }
  });
};

giftVoucherSchema.statics.getValidVouchers = function(email) {
  return this.find({
    recipientEmail: email.toLowerCase(),
    status: 'delivered',
    expiryDate: { $gt: new Date() },
    remainingAmount: { $gt: 0 }
  }).sort({ createdAt: -1 });
};

// Indexes
giftVoucherSchema.index({ code: 1 }, { unique: true });
giftVoucherSchema.index({ recipientEmail: 1 });
giftVoucherSchema.index({ senderEmail: 1 });
giftVoucherSchema.index({ status: 1 });
giftVoucherSchema.index({ expiryDate: 1 });
giftVoucherSchema.index({ deliveryDate: 1 });

module.exports = mongoose.model('GiftVoucher', giftVoucherSchema);
