// server/routes/giftVouchers.js
const express = require('express');
const GiftVoucher = require('../models/GiftVoucher');
const { optionalAuth, authenticateToken } = require('../middleware/auth');
const { general: generalLimiter } = require('../middleware/rateLimiter');
const { HTTP_STATUS, MESSAGES, SUCCESS_RESPONSE, ERROR_RESPONSE } = require('../utils/constants');
const { validateObjectId } = require('../middleware/validation');

const router = express.Router();

// Create gift voucher (purchase)
router.post('/purchase', generalLimiter, async (req, res) => {
  try {
    const {
      amount,
      design,
      recipientName,
      recipientEmail,
      senderName,
      senderEmail,
      personalMessage,
      deliveryDate
    } = req.body;

    // Validation
    if (!amount || amount < 10 || amount > 1000) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json(
        ERROR_RESPONSE('Amount must be between $10 and $1000', 'INVALID_AMOUNT')
      );
    }

    if (!recipientName || !recipientEmail || !senderName || !senderEmail) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json(
        ERROR_RESPONSE('Recipient and sender information is required', 'MISSING_FIELDS')
      );
    }

    // Create gift voucher
    const giftVoucher = new GiftVoucher({
      amount,
      design,
      recipientName,
      recipientEmail,
      senderName,
      senderEmail,
      personalMessage,
      deliveryDate: deliveryDate ? new Date(deliveryDate) : new Date(),
      status: 'delivered', // For demo purposes, mark as delivered immediately
      paymentStatus: 'completed', // For demo purposes
      metadata: {
        userAgent: req.get('User-Agent'),
        ipAddress: req.ip
      }
    });

    await giftVoucher.save();

    // In a real app, you would:
    // 1. Process payment with Stripe/PayPal
    // 2. Send email to recipient
    // 3. Handle delivery scheduling

    res.status(HTTP_STATUS.CREATED).json(
      SUCCESS_RESPONSE({
        voucher: {
          id: giftVoucher._id,
          code: giftVoucher.code,
          amount: giftVoucher.amount,
          status: giftVoucher.status,
          expiryDate: giftVoucher.expiryDate
        }
      }, 'Gift voucher created successfully')
    );

  } catch (error) {
    console.error('Gift voucher purchase error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      ERROR_RESPONSE(MESSAGES.SERVER_ERROR, 'VOUCHER_PURCHASE_ERROR')
    );
  }
});

// Get voucher details by code
router.get('/code/:code', generalLimiter, async (req, res) => {
  try {
    const { code } = req.params;

    const voucher = await GiftVoucher.findByCode(code);
    
    if (!voucher) {
      return res.status(HTTP_STATUS.NOT_FOUND).json(
        ERROR_RESPONSE('Gift voucher not found', 'VOUCHER_NOT_FOUND')
      );
    }

    // Return limited info for security
    res.status(HTTP_STATUS.OK).json(
      SUCCESS_RESPONSE({
        code: voucher.code,
        amount: voucher.amount,
        remainingAmount: voucher.remainingAmount,
        status: voucher.status,
        expiryDate: voucher.expiryDate,
        isValid: voucher.isValid()
      })
    );

  } catch (error) {
    console.error('Get voucher by code error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      ERROR_RESPONSE(MESSAGES.SERVER_ERROR, 'GET_VOUCHER_ERROR')
    );
  }
});

// Redeem voucher
router.post('/redeem', generalLimiter, async (req, res) => {
  try {
    const { code, amount, orderId, description } = req.body;

    if (!code || !amount) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json(
        ERROR_RESPONSE('Voucher code and amount are required', 'MISSING_FIELDS')
      );
    }

    const voucher = await GiftVoucher.findByCode(code);
    
    if (!voucher) {
      return res.status(HTTP_STATUS.NOT_FOUND).json(
        ERROR_RESPONSE('Gift voucher not found', 'VOUCHER_NOT_FOUND')
      );
    }

    try {
      await voucher.redeem(amount, orderId, description);
      
      res.status(HTTP_STATUS.OK).json(
        SUCCESS_RESPONSE({
          remainingAmount: voucher.remainingAmount,
          status: voucher.status
        }, 'Voucher redeemed successfully')
      );

    } catch (redeemError) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json(
        ERROR_RESPONSE(redeemError.message, 'REDEMPTION_ERROR')
      );
    }

  } catch (error) {
    console.error('Redeem voucher error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      ERROR_RESPONSE(MESSAGES.SERVER_ERROR, 'REDEEM_VOUCHER_ERROR')
    );
  }
});

// Get user's vouchers (received)
router.get('/my-vouchers', authenticateToken, async (req, res) => {
  try {
    const userEmail = req.user.email;

    const vouchers = await GiftVoucher.getValidVouchers(userEmail);

    res.status(HTTP_STATUS.OK).json(
      SUCCESS_RESPONSE(vouchers.map(voucher => ({
        id: voucher._id,
        code: voucher.code,
        amount: voucher.amount,
        remainingAmount: voucher.remainingAmount,
        senderName: voucher.senderName,
        personalMessage: voucher.personalMessage,
        status: voucher.status,
        expiryDate: voucher.expiryDate,
        createdAt: voucher.createdAt,
        isValid: voucher.isValid()
      })))
    );

  } catch (error) {
    console.error('Get user vouchers error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      ERROR_RESPONSE(MESSAGES.SERVER_ERROR, 'GET_USER_VOUCHERS_ERROR')
    );
  }
});

// Get vouchers sent by user
router.get('/sent-vouchers', authenticateToken, async (req, res) => {
  try {
    const userEmail = req.user.email;

    const vouchers = await GiftVoucher.find({
      senderEmail: userEmail.toLowerCase()
    }).sort({ createdAt: -1 });

    res.status(HTTP_STATUS.OK).json(
      SUCCESS_RESPONSE(vouchers.map(voucher => ({
        id: voucher._id,
        code: voucher.code,
        amount: voucher.amount,
        remainingAmount: voucher.remainingAmount,
        recipientName: voucher.recipientName,
        recipientEmail: voucher.recipientEmail,
        personalMessage: voucher.personalMessage,
        status: voucher.status,
        expiryDate: voucher.expiryDate,
        createdAt: voucher.createdAt,
        redemptions: voucher.redemptions
      })))
    );

  } catch (error) {
    console.error('Get sent vouchers error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      ERROR_RESPONSE(MESSAGES.SERVER_ERROR, 'GET_SENT_VOUCHERS_ERROR')
    );
  }
});

// Cancel voucher (only if not redeemed)
router.patch('/:id/cancel', authenticateToken, validateObjectId, async (req, res) => {
  try {
    const { id } = req.params;
    const userEmail = req.user.email;

    const voucher = await GiftVoucher.findById(id);
    
    if (!voucher) {
      return res.status(HTTP_STATUS.NOT_FOUND).json(
        ERROR_RESPONSE('Gift voucher not found', 'VOUCHER_NOT_FOUND')
      );
    }

    // Only sender can cancel
    if (voucher.senderEmail !== userEmail.toLowerCase()) {
      return res.status(HTTP_STATUS.FORBIDDEN).json(
        ERROR_RESPONSE('Only the sender can cancel this voucher', 'UNAUTHORIZED_CANCEL')
      );
    }

    try {
      await voucher.cancel();
      
      res.status(HTTP_STATUS.OK).json(
        SUCCESS_RESPONSE({
          status: voucher.status
        }, 'Voucher cancelled successfully')
      );

    } catch (cancelError) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json(
        ERROR_RESPONSE(cancelError.message, 'CANCEL_ERROR')
      );
    }

  } catch (error) {
    console.error('Cancel voucher error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      ERROR_RESPONSE(MESSAGES.SERVER_ERROR, 'CANCEL_VOUCHER_ERROR')
    );
  }
});

// Get voucher statistics (admin only)
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    // In a real app, you'd check for admin role here
    
    const stats = await GiftVoucher.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalAmount: { $sum: '$amount' },
          totalRemaining: { $sum: '$remainingAmount' }
        }
      }
    ]);

    const totalVouchers = await GiftVoucher.countDocuments();
    const totalValue = await GiftVoucher.aggregate([
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    res.status(HTTP_STATUS.OK).json(
      SUCCESS_RESPONSE({
        totalVouchers,
        totalValue: totalValue[0]?.total || 0,
        statusBreakdown: stats
      })
    );

  } catch (error) {
    console.error('Get voucher stats error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      ERROR_RESPONSE(MESSAGES.SERVER_ERROR, 'GET_STATS_ERROR')
    );
  }
});

module.exports = router;
