// server/models/Contact.js
const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    lowercase: true,
    trim: true,
    match: [
      /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
      'Please enter a valid email'
    ]
  },
  subject: {
    type: String,
    required: [true, 'Subject is required'],
    trim: true,
    maxlength: [200, 'Subject cannot exceed 200 characters']
  },
  message: {
    type: String,
    required: [true, 'Message is required'],
    trim: true,
    minlength: [10, 'Message must be at least 10 characters'],
    maxlength: [1000, 'Message cannot exceed 1000 characters']
  },
  category: {
    type: String,
    enum: ['general', 'support', 'bug-report', 'feature-request', 'business'],
    default: 'general'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['new', 'in-progress', 'resolved', 'closed'],
    default: 'new'
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false // Allow anonymous contact
  },
  ipAddress: {
    type: String,
    required: true
  },
  userAgent: String,
  metadata: {
    source: {
      type: String,
      default: 'contact-form'
    },
    referrer: String,
    browserInfo: {
      browser: String,
      version: String,
      os: String
    }
  },
  response: {
    message: String,
    respondedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    respondedAt: Date,
    method: {
      type: String,
      enum: ['email', 'phone', 'in-app'],
      default: 'email'
    }
  },
  emailSent: {
    confirmationSent: {
      type: Boolean,
      default: false
    },
    confirmationSentAt: Date,
    adminNotificationSent: {
      type: Boolean,
      default: false
    },
    adminNotificationSentAt: Date,
    emailErrors: [{
      error: String,
      timestamp: {
        type: Date,
        default: Date.now
      }
    }]
  },
  tags: [{
    type: String,
    lowercase: true
  }],
  attachments: [{
    filename: String,
    originalName: String,
    mimeType: String,
    size: Number,
    path: String
  }],
  isSpam: {
    type: Boolean,
    default: false
  },
  spamScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  archived: {
    type: Boolean,
    default: false
  },
  archivedAt: Date
}, {
  timestamps: true
});

// Indexes for better query performance
contactSchema.index({ email: 1 });
contactSchema.index({ status: 1 });
contactSchema.index({ category: 1 });
contactSchema.index({ priority: 1 });
contactSchema.index({ createdAt: -1 });
contactSchema.index({ userId: 1 });
contactSchema.index({ isSpam: 1 });

// Text index for search functionality
contactSchema.index({
  name: 'text',
  email: 'text',
  subject: 'text',
  message: 'text'
});

// Virtual for response time (if responded)
contactSchema.virtual('responseTime').get(function() {
  if (this.response && this.response.respondedAt) {
    const responseTime = this.response.respondedAt - this.createdAt;
    const hours = Math.floor(responseTime / (1000 * 60 * 60));
    return `${hours} hours`;
  }
  return null;
});

// Instance method to mark as responded
contactSchema.methods.markResponded = function(responseData, responderId) {
  this.status = 'resolved';
  this.response = {
    ...responseData,
    respondedBy: responderId,
    respondedAt: new Date()
  };
  return this.save();
};

// Instance method to mark as spam
contactSchema.methods.markAsSpam = function(score = 100) {
  this.isSpam = true;
  this.spamScore = score;
  this.status = 'closed';
  return this.save();
};

// Instance method to archive
contactSchema.methods.archive = function() {
  this.archived = true;
  this.archivedAt = new Date();
  return this.save();
};

// Static method to find by status
contactSchema.statics.findByStatus = function(status) {
  return this.find({ 
    status, 
    isSpam: false,
    archived: false 
  }).sort({ createdAt: -1 });
};

// Static method to get unresolved messages
contactSchema.statics.getUnresolved = function() {
  return this.find({
    status: { $in: ['new', 'in-progress'] },
    isSpam: false,
    archived: false
  }).sort({ priority: -1, createdAt: -1 });
};

// Static method for analytics
contactSchema.statics.getStats = function(dateFrom, dateTo) {
  const matchStage = {
    createdAt: {
      $gte: dateFrom,
      $lte: dateTo
    },
    isSpam: false
  };

  return this.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        totalMessages: { $sum: 1 },
        resolvedMessages: {
          $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] }
        },
        byCategory: {
          $push: '$category'
        },
        byPriority: {
          $push: '$priority'
        }
      }
    }
  ]);
};

// Pre-save middleware to detect potential spam
contactSchema.pre('save', function(next) {
  if (this.isNew) {
    // Simple spam detection
    const spamKeywords = ['spam', 'free money', 'click here', 'limited time'];
    const messageText = this.message.toLowerCase();
    
    let spamScore = 0;
    spamKeywords.forEach(keyword => {
      if (messageText.includes(keyword)) {
        spamScore += 25;
      }
    });
    
    // Check for excessive links
    const linkCount = (messageText.match(/http/g) || []).length;
    if (linkCount > 2) {
      spamScore += 30;
    }
    
    this.spamScore = Math.min(spamScore, 100);
    
    if (spamScore >= 75) {
      this.isSpam = true;
      this.status = 'closed';
    }
  }
  next();
});

// Ensure virtual fields are serialized
contactSchema.set('toJSON', {
  virtuals: true,
  transform: function(doc, ret) {
    delete ret.__v;
    // Don't expose sensitive info in JSON
    delete ret.ipAddress;
    delete ret.userAgent;
    return ret;
  }
});

module.exports = mongoose.model('Contact', contactSchema);