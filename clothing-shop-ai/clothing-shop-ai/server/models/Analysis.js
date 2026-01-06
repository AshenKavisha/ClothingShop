// server/models/Analysis.js
const mongoose = require('mongoose');

const analysisSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false // Allow anonymous analysis
  },
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  imageData: {
    filename: {
      type: String,
      required: true
    },
    originalName: String,
    mimeType: String,
    size: Number,
    path: String
  },
  bodyAnalysis: {
    bodyType: {
      type: String,
      enum: ['slim', 'athletic', 'average', 'curvy', 'plus-size', 'apple', 'pear', 'hourglass', 'rectangle', 'inverted-triangle']
    },
    measurements: {
      chest: Number,
      waist: Number,
      hips: Number,
      shoulders: Number
    },
    proportions: {
      shoulderToWaist: Number,
      waistToHip: Number,
      torsoLength: Number
    },
    confidenceScore: {
      type: Number,
      min: 0,
      max: 100
    }
  },
  sizeRecommendation: {
    recommendedSize: {
      type: String,
      required: function() {
        return this.status === 'completed';
      }
    },
    confidence: {
      type: Number,
      required: function() {
        return this.status === 'completed';
      },
      min: 0,
      max: 100
    },
    reasoning: [{
      type: String
    }],
    alternatives: [{
      size: String,
      note: String,
      confidence: Number
    }],
    fitPrediction: {
      type: String,
      enum: ['too-tight', 'snug', 'perfect', 'regular', 'loose', 'too-loose']
    }
  },
  aiProcessingDetails: {
    model: {
      type: String,
      default: 'gemini-pro-vision'
    },
    processingTime: Number, // in milliseconds
    apiCalls: Number,
    tokens: {
      input: Number,
      output: Number
    },
    prompt: String,
    rawResponse: String
  },
  feedback: {
    wasHelpful: {
      type: Boolean,
      default: null
    },
    actualSize: String,
    fitRating: {
      type: Number,
      min: 1,
      max: 5
    },
    comments: String,
    submittedAt: Date
  },
  status: {
    type: String,
    enum: ['processing', 'completed', 'failed', 'expired'],
    default: 'processing'
  },
  errorDetails: {
    message: String,
    code: String,
    timestamp: Date
  },
  sessionId: {
    type: String,
    required: true
  },
  ipAddress: String,
  userAgent: String,
  expiresAt: {
    type: Date,
    default: Date.now,
    expires: 2592000 // 30 days in seconds
  }
}, {
  timestamps: true
});

// Indexes for better query performance
analysisSchema.index({ userId: 1, createdAt: -1 });
analysisSchema.index({ productId: 1 });
analysisSchema.index({ sessionId: 1 });
analysisSchema.index({ status: 1 });
analysisSchema.index({ createdAt: -1 });
analysisSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Virtual for processing duration
analysisSchema.virtual('processingDuration').get(function() {
  if (this.aiProcessingDetails && this.aiProcessingDetails.processingTime) {
    return `${this.aiProcessingDetails.processingTime}ms`;
  }
  return null;
});

// Instance method to update feedback
analysisSchema.methods.addFeedback = function(feedbackData) {
  this.feedback = {
    ...this.feedback,
    ...feedbackData,
    submittedAt: new Date()
  };
  return this.save();
};

// Instance method to mark as completed
analysisSchema.methods.markCompleted = function(data) {
  this.status = 'completed';
  
  // Handle different data structures
  if (data.sizeRecommendation) {
    // If data has sizeRecommendation property
    this.sizeRecommendation = data.sizeRecommendation;
    this.bodyAnalysis = data.bodyAnalysis;
    this.aiProcessingDetails = data.aiProcessingDetails;
  } else if (data.recommendedSize) {
    // If data is the sizeRecommendation object itself
    this.sizeRecommendation = data;
  } else {
    // Fallback - treat entire data as sizeRecommendation
    this.sizeRecommendation = data;
  }
  
  this.completedAt = new Date();
  return this.save();
};

// Instance method to mark as failed
analysisSchema.methods.markFailed = function(error) {
  this.status = 'failed';
  this.errorDetails = {
    message: error.message,
    code: error.code || 'UNKNOWN_ERROR',
    timestamp: new Date()
  };
  return this.save();
};

// Static method to find user's analysis history
analysisSchema.statics.findUserHistory = function(userId, limit = 10) {
  return this.find({ userId })
    .populate('productId', 'name category images brand')
    .sort({ createdAt: -1 })
    .limit(limit);
};

// Static method to get analytics data
analysisSchema.statics.getAnalytics = function(dateFrom, dateTo) {
  const matchStage = {
    createdAt: {
      $gte: dateFrom,
      $lte: dateTo
    }
  };

  return this.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        totalAnalyses: { $sum: 1 },
        successfulAnalyses: {
          $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
        },
        averageConfidence: {
          $avg: '$sizeRecommendation.confidence'
        },
        averageProcessingTime: {
          $avg: '$aiProcessingDetails.processingTime'
        }
      }
    }
  ]);
};

// Pre-save middleware to generate session ID if not provided
analysisSchema.pre('save', function(next) {
  if (!this.sessionId) {
    this.sessionId = new mongoose.Types.ObjectId().toString();
  }
  next();
});

// Ensure virtual fields are serialized
analysisSchema.set('toJSON', {
  virtuals: true,
  transform: function(doc, ret) {
    delete ret.__v;
    delete ret.aiProcessingDetails.rawResponse; // Don't expose raw AI response
    return ret;
  }
});

module.exports = mongoose.model('Analysis', analysisSchema);