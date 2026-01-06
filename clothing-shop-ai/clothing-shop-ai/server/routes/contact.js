// server/routes/contact.js
const express = require('express');
const Contact = require('../models/Contact');
const { optionalAuth, authenticateToken, requireAdmin } = require('../middleware/auth');
const { validateContactForm, validateObjectId, validatePagination } = require('../middleware/validation');
const { contact: contactLimiter, general: generalLimiter } = require('../middleware/rateLimiter');
const emailService = require('../services/emailService');
const { HTTP_STATUS, MESSAGES, SUCCESS_RESPONSE, ERROR_RESPONSE } = require('../utils/constants');
const { getClientIP, parsePaginationParams, generatePagination } = require('../utils/helpers');

const router = express.Router();

// Submit contact form
router.post('/send', contactLimiter, optionalAuth, validateContactForm, async (req, res) => {
  try {
    const { name, email, subject, message, category = 'general' } = req.body;

    // Create contact record
    const contact = new Contact({
      name,
      email,
      subject,
      message,
      category,
      userId: req.user?._id || null,
      ipAddress: getClientIP(req),
      userAgent: req.get('User-Agent'),
      metadata: {
        source: 'contact-form',
        referrer: req.get('Referer') || null,
        browserInfo: {
          userAgent: req.get('User-Agent')
        }
      }
    });

    await contact.save();

    // Send emails asynchronously
    sendContactEmails(contact);

    res.status(HTTP_STATUS.CREATED).json(
      SUCCESS_RESPONSE({
        id: contact._id,
        message: 'Contact form submitted successfully'
      }, MESSAGES.CONTACT_SENT)
    );

  } catch (error) {
    console.error('Contact form submission error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      ERROR_RESPONSE(MESSAGES.SERVER_ERROR, 'CONTACT_SUBMISSION_ERROR')
    );
  }
});

// Get contact form status
router.get('/status/:id', validateObjectId(), async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id)
      .select('status response.message response.respondedAt emailSent')
      .lean();

    if (!contact) {
      return res.status(HTTP_STATUS.NOT_FOUND).json(
        ERROR_RESPONSE('Contact message not found', 'CONTACT_NOT_FOUND')
      );
    }

    res.status(HTTP_STATUS.OK).json(
      SUCCESS_RESPONSE(contact)
    );

  } catch (error) {
    console.error('Contact status error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      ERROR_RESPONSE(MESSAGES.SERVER_ERROR, 'STATUS_ERROR')
    );
  }
});

// Admin routes

// Get all contact messages (admin only)
router.get('/admin/messages', authenticateToken, requireAdmin, validatePagination, async (req, res) => {
  try {
    const { page, limit, skip } = parsePaginationParams(req.query);
    const { status, category, priority, search } = req.query;

    // Build filter
    const filter = { archived: false };
    if (status) filter.status = status;
    if (category) filter.category = category;
    if (priority) filter.priority = priority;
    if (search) {
      filter.$or = [
        { name: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') },
        { subject: new RegExp(search, 'i') },
        { message: new RegExp(search, 'i') }
      ];
    }

    const [messages, total] = await Promise.all([
      Contact.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Contact.countDocuments(filter)
    ]);

    const pagination = generatePagination(page, limit, total);

    res.status(HTTP_STATUS.OK).json(
      SUCCESS_RESPONSE({
        messages,
        pagination
      })
    );

  } catch (error) {
    console.error('Get contact messages error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      ERROR_RESPONSE(MESSAGES.SERVER_ERROR, 'MESSAGES_FETCH_ERROR')
    );
  }
});

// Get single contact message (admin only)
router.get('/admin/messages/:id', authenticateToken, requireAdmin, validateObjectId(), async (req, res) => {
  try {
    const message = await Contact.findById(req.params.id)
      .populate('userId', 'firstName lastName email')
      .lean();

    if (!message) {
      return res.status(HTTP_STATUS.NOT_FOUND).json(
        ERROR_RESPONSE('Contact message not found', 'CONTACT_NOT_FOUND')
      );
    }

    res.status(HTTP_STATUS.OK).json(
      SUCCESS_RESPONSE(message)
    );

  } catch (error) {
    console.error('Get contact message error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      ERROR_RESPONSE(MESSAGES.SERVER_ERROR, 'MESSAGE_FETCH_ERROR')
    );
  }
});

// Respond to contact message (admin only)
router.post('/admin/messages/:id/respond', authenticateToken, requireAdmin, validateObjectId(), async (req, res) => {
  try {
    const { responseMessage, method = 'email' } = req.body;

    if (!responseMessage) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json(
        ERROR_RESPONSE('Response message is required', 'RESPONSE_REQUIRED')
      );
    }

    const contact = await Contact.findById(req.params.id);
    if (!contact) {
      return res.status(HTTP_STATUS.NOT_FOUND).json(
        ERROR_RESPONSE('Contact message not found', 'CONTACT_NOT_FOUND')
      );
    }

    // Mark as responded
    await contact.markResponded({
      message: responseMessage,
      method
    }, req.user._id);

    // Send response email (if method is email)
    if (method === 'email') {
      try {
        await emailService.sendCustomEmail(contact.email, {
          subject: `Re: ${contact.subject}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2>Response to Your Inquiry</h2>
              <p>Hi ${contact.name},</p>
              <p>Thank you for contacting StyleFit AI. Here's our response to your inquiry:</p>
              <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
                ${responseMessage.replace(/\n/g, '<br>')}
              </div>
              <p>If you have any additional questions, please don't hesitate to reach out.</p>
              <p>Best regards,<br>The StyleFit AI Support Team</p>
            </div>
          `
        });
      } catch (emailError) {
        console.error('Failed to send response email:', emailError);
      }
    }

    res.status(HTTP_STATUS.OK).json(
      SUCCESS_RESPONSE(null, 'Response sent successfully')
    );

  } catch (error) {
    console.error('Contact response error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      ERROR_RESPONSE(MESSAGES.SERVER_ERROR, 'RESPONSE_ERROR')
    );
  }
});

// Update contact status (admin only)
router.put('/admin/messages/:id/status', authenticateToken, requireAdmin, validateObjectId(), async (req, res) => {
  try {
    const { status, priority } = req.body;
    
    const updateData = {};
    if (status) updateData.status = status;
    if (priority) updateData.priority = priority;

    const contact = await Contact.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );

    if (!contact) {
      return res.status(HTTP_STATUS.NOT_FOUND).json(
        ERROR_RESPONSE('Contact message not found', 'CONTACT_NOT_FOUND')
      );
    }

    res.status(HTTP_STATUS.OK).json(
      SUCCESS_RESPONSE(contact, 'Status updated successfully')
    );

  } catch (error) {
    console.error('Status update error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      ERROR_RESPONSE(MESSAGES.SERVER_ERROR, 'STATUS_UPDATE_ERROR')
    );
  }
});

// Archive contact message (admin only)
router.put('/admin/messages/:id/archive', authenticateToken, requireAdmin, validateObjectId(), async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id);
    if (!contact) {
      return res.status(HTTP_STATUS.NOT_FOUND).json(
        ERROR_RESPONSE('Contact message not found', 'CONTACT_NOT_FOUND')
      );
    }

    await contact.archive();

    res.status(HTTP_STATUS.OK).json(
      SUCCESS_RESPONSE(null, 'Message archived successfully')
    );

  } catch (error) {
    console.error('Archive error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      ERROR_RESPONSE(MESSAGES.SERVER_ERROR, 'ARCHIVE_ERROR')
    );
  }
});

// Get contact statistics (admin only)
router.get('/admin/stats', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { dateFrom, dateTo } = req.query;
    
    const matchStage = { archived: false };
    if (dateFrom && dateTo) {
      matchStage.createdAt = {
        $gte: new Date(dateFrom),
        $lte: new Date(dateTo)
      };
    }

    const stats = await Contact.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: null,
          totalMessages: { $sum: 1 },
          newMessages: {
            $sum: { $cond: [{ $eq: ['$status', 'new'] }, 1, 0] }
          },
          resolvedMessages: {
            $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] }
          },
          averageResponseTime: {
            $avg: {
              $cond: [
                { $ne: ['$response.respondedAt', null] },
                { $subtract: ['$response.respondedAt', '$createdAt'] },
                null
              ]
            }
          }
        }
      }
    ]);

    const categoryStats = await Contact.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    res.status(HTTP_STATUS.OK).json(
      SUCCESS_RESPONSE({
        overview: stats[0] || {},
        categories: categoryStats
      })
    );

  } catch (error) {
    console.error('Contact stats error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      ERROR_RESPONSE(MESSAGES.SERVER_ERROR, 'STATS_ERROR')
    );
  }
});

// Background email sending function
async function sendContactEmails(contact) {
  try {
    // Send confirmation email to user
    await emailService.sendAutoReply({
      name: contact.name,
      email: contact.email,
      subject: contact.subject,
      message: contact.message
    });

    // Update contact record
    await Contact.findByIdAndUpdate(contact._id, {
      'emailSent.confirmationSent': true,
      'emailSent.confirmationSentAt': new Date()
    });

    // Send notification email to admin
    await emailService.sendContactFormNotification({
      name: contact.name,
      email: contact.email,
      subject: contact.subject,
      message: contact.message
    });

    // Update contact record
    await Contact.findByIdAndUpdate(contact._id, {
      'emailSent.adminNotificationSent': true,
      'emailSent.adminNotificationSentAt': new Date()
    });

  } catch (error) {
    console.error('Email sending error:', error);
    
    // Log email error in contact record
    await Contact.findByIdAndUpdate(contact._id, {
      $push: {
        'emailSent.emailErrors': {
          error: error.message,
          timestamp: new Date()
        }
      }
    });
  }
}

module.exports = router;