// server/routes/ai.js
const express = require('express');
const Product = require('../models/Product');
const Analysis = require('../models/Analysis');
const { optionalAuth, authenticateToken } = require('../middleware/auth');
const { handleMemoryUpload, handleUploadError, validateUploadedFile } = require('../middleware/upload');
const { validateObjectId } = require('../middleware/validation');
const { ai: aiLimiter } = require('../middleware/rateLimiter');
const geminiService = require('../services/geminiService');
const imageProcessor = require('../services/imageProcessor');
const sizeCalculator = require('../services/sizeCalculator');
const { HTTP_STATUS, MESSAGES, SUCCESS_RESPONSE, ERROR_RESPONSE } = require('../utils/constants');
const { getClientIP, generateUniqueId } = require('../utils/helpers');

const router = express.Router();

// Analyze photo for size recommendation
router.post('/analyze-size', 
  aiLimiter, 
  optionalAuth, 
  handleMemoryUpload, 
  handleUploadError, 
  validateUploadedFile, 
  async (req, res) => {
    try {
      const { productId } = req.body;
      const file = req.file;

      if (!productId) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json(
          ERROR_RESPONSE('Product ID is required', 'PRODUCT_ID_REQUIRED')
        );
      }

      // Get product details
      const product = await Product.findById(productId);
      if (!product || !product.isActive) {
        return res.status(HTTP_STATUS.NOT_FOUND).json(
          ERROR_RESPONSE(MESSAGES.PRODUCT_NOT_FOUND, 'PRODUCT_NOT_FOUND')
        );
      }

      // Create analysis record
      const sessionId = generateUniqueId();
      const analysis = new Analysis({
        userId: req.user?._id || null,
        productId: productId,
        imageData: {
          filename: file.filename || 'memory-upload',
          originalName: file.originalname,
          mimeType: file.mimetype,
          size: file.size
        },
        sessionId: sessionId,
        ipAddress: getClientIP(req),
        userAgent: req.get('User-Agent'),
        status: 'processing'
      });

      await analysis.save();

      // Start AI processing in background
      processAnalysisAsync(analysis._id, file, product);

      // Return immediate response with analysis ID
      res.status(HTTP_STATUS.CREATED).json(
        SUCCESS_RESPONSE({
          analysisId: analysis._id,
          sessionId: sessionId,
          status: 'processing',
          estimatedTime: '10-30 seconds'
        }, 'Analysis started successfully')
      );

    } catch (error) {
      console.error('AI analysis error:', error);
      res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
        ERROR_RESPONSE(MESSAGES.AI_ANALYSIS_FAILED, 'AI_ANALYSIS_ERROR')
      );
    }
  }
);

// Get analysis result
router.get('/analysis/:id', validateObjectId(), async (req, res) => {
  try {
    const analysis = await Analysis.findById(req.params.id)
      .populate('productId', 'name category brand sizes fitType')
      .lean();

    if (!analysis) {
      return res.status(HTTP_STATUS.NOT_FOUND).json(
        ERROR_RESPONSE('Analysis not found', 'ANALYSIS_NOT_FOUND')
      );
    }

    res.status(HTTP_STATUS.OK).json(
      SUCCESS_RESPONSE(analysis)
    );

  } catch (error) {
    console.error('Get analysis error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      ERROR_RESPONSE(MESSAGES.SERVER_ERROR, 'ANALYSIS_FETCH_ERROR')
    );
  }
});

// Submit feedback for analysis
router.post('/analysis/:id/feedback', validateObjectId(), async (req, res) => {
  try {
    const { wasHelpful, actualSize, fitRating, comments } = req.body;
    
    const analysis = await Analysis.findById(req.params.id);
    if (!analysis) {
      return res.status(HTTP_STATUS.NOT_FOUND).json(
        ERROR_RESPONSE('Analysis not found', 'ANALYSIS_NOT_FOUND')
      );
    }

    await analysis.addFeedback({
      wasHelpful,
      actualSize,
      fitRating,
      comments
    });

    res.status(HTTP_STATUS.OK).json(
      SUCCESS_RESPONSE(null, 'Feedback submitted successfully')
    );

  } catch (error) {
    console.error('Feedback submission error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      ERROR_RESPONSE(MESSAGES.SERVER_ERROR, 'FEEDBACK_ERROR')
    );
  }
});

// Get size recommendation using manual measurements
router.post('/recommend-size', optionalAuth, async (req, res) => {
  try {
    const { productId, measurements, preferences } = req.body;

    if (!productId || !measurements) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json(
        ERROR_RESPONSE('Product ID and measurements are required', 'MISSING_DATA')
      );
    }

    // Get product details
    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      return res.status(HTTP_STATUS.NOT_FOUND).json(
        ERROR_RESPONSE(MESSAGES.PRODUCT_NOT_FOUND, 'PRODUCT_NOT_FOUND')
      );
    }

    // Validate measurements
    sizeCalculator.validateMeasurements(measurements, product.category);

    // Calculate size recommendation
    const recommendation = sizeCalculator.calculateRecommendedSize(
      measurements, 
      product, 
      preferences
    );

    res.status(HTTP_STATUS.OK).json(
      SUCCESS_RESPONSE({
        product: {
          id: product._id,
          name: product.name,
          category: product.category,
          sizes: product.sizes
        },
        recommendation
      })
    );

  } catch (error) {
    console.error('Size recommendation error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      ERROR_RESPONSE(error.message || MESSAGES.SERVER_ERROR, 'SIZE_CALCULATION_ERROR')
    );
  }
});

// Get AI service statistics
router.get('/stats', async (req, res) => {
  try {
    const stats = await geminiService.getUsageStats();
    
    res.status(HTTP_STATUS.OK).json(
      SUCCESS_RESPONSE(stats)
    );

  } catch (error) {
    console.error('AI stats error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      ERROR_RESPONSE(MESSAGES.SERVER_ERROR, 'STATS_ERROR')
    );
  }
});

// Get user's analysis history
router.get('/history', authenticateToken, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const [analyses, total] = await Promise.all([
      Analysis.find({ userId: req.user._id, status: 'completed' })
        .populate('productId', 'name category brand images')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Analysis.countDocuments({ userId: req.user._id, status: 'completed' })
    ]);

    const pagination = {
      currentPage: parseInt(page),
      totalPages: Math.ceil(total / limit),
      totalItems: total,
      hasNext: page < Math.ceil(total / limit),
      hasPrev: page > 1
    };

    res.status(HTTP_STATUS.OK).json(
      SUCCESS_RESPONSE({
        analyses,
        pagination
      })
    );

  } catch (error) {
    console.error('Analysis history error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      ERROR_RESPONSE(MESSAGES.SERVER_ERROR, 'HISTORY_ERROR')
    );
  }
});

// Background processing function
async function processAnalysisAsync(analysisId, file, product) {
  try {
    const startTime = Date.now();
    
    // Get analysis record
    const analysis = await Analysis.findById(analysisId);
    if (!analysis) return;

    // Optimize image for AI processing
    const optimizedBuffer = await imageProcessor.optimizeForAI(file.buffer);

    // Perform AI body analysis
    const bodyAnalysis = await geminiService.analyzeBodyMeasurements(
      optimizedBuffer,
      file.mimetype,
      product.category
    );

    // Generate size recommendation
    const sizeRecommendation = await geminiService.recommendSize(bodyAnalysis, product);

    // Calculate processing time
    const processingTime = Date.now() - startTime;

    // Update analysis with results
    await analysis.markCompleted({
      sizeRecommendation,
      bodyAnalysis,
      aiProcessingDetails: {
        model: 'gemini-pro-vision',
        processingTime,
        apiCalls: 2, // body analysis + size recommendation
        prompt: 'AI size analysis and recommendation'
      }
    });

    // Increment product analysis count
    await product.incrementAnalysisCount();

    console.log(`Analysis ${analysisId} completed in ${processingTime}ms`);

  } catch (error) {
    console.error(`Analysis ${analysisId} failed:`, error);
    
    // Mark analysis as failed
    const analysis = await Analysis.findById(analysisId);
    if (analysis) {
      await analysis.markFailed(error);
    }
  }
}

module.exports = router;