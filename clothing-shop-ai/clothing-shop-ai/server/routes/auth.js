// server/routes/auth.js
const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { authenticateToken, generateToken } = require('../middleware/auth');
const { validateUserRegistration, validateUserLogin } = require('../middleware/validation');
const { auth: authLimiter } = require('../middleware/rateLimiter');
const { HTTP_STATUS, MESSAGES, SUCCESS_RESPONSE, ERROR_RESPONSE } = require('../utils/constants');
const { getClientIP } = require('../utils/helpers');

const router = express.Router();

// Register new user
router.post('/register', authLimiter, validateUserRegistration, async (req, res) => {
  try {
    const { firstName, lastName, email, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res.status(HTTP_STATUS.CONFLICT).json(
        ERROR_RESPONSE(MESSAGES.EMAIL_EXISTS, 'EMAIL_EXISTS')
      );
    }

    // Create new user
    const user = new User({
      firstName,
      lastName,
      email,
      password, // Will be hashed by pre-save middleware
      lastLogin: new Date()
    });

    await user.save();

    // Generate JWT token
    const token = generateToken(user._id);

    // Get user profile without password
    const userProfile = user.getPublicProfile();

    res.status(HTTP_STATUS.CREATED).json(
      SUCCESS_RESPONSE({
        user: userProfile,
        token
      }, MESSAGES.USER_CREATED)
    );

  } catch (error) {
    console.error('Registration error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      ERROR_RESPONSE(MESSAGES.SERVER_ERROR, 'REGISTRATION_ERROR')
    );
  }
});

// Login user
router.post('/login', authLimiter, validateUserLogin, async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const user = await User.findByEmail(email);
    if (!user) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json(
        ERROR_RESPONSE(MESSAGES.INVALID_CREDENTIALS, 'INVALID_CREDENTIALS')
      );
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json(
        ERROR_RESPONSE(MESSAGES.INVALID_CREDENTIALS, 'INVALID_CREDENTIALS')
      );
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate JWT token
    const token = generateToken(user._id);

    // Get user profile without password
    const userProfile = user.getPublicProfile();

    res.status(HTTP_STATUS.OK).json(
      SUCCESS_RESPONSE({
        user: userProfile,
        token
      }, MESSAGES.LOGIN_SUCCESS)
    );

  } catch (error) {
    console.error('Login error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      ERROR_RESPONSE(MESSAGES.SERVER_ERROR, 'LOGIN_ERROR')
    );
  }
});

// Get current user profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    
    if (!user) {
      return res.status(HTTP_STATUS.NOT_FOUND).json(
        ERROR_RESPONSE(MESSAGES.USER_NOT_FOUND, 'USER_NOT_FOUND')
      );
    }

    res.status(HTTP_STATUS.OK).json(
      SUCCESS_RESPONSE(user.getPublicProfile())
    );

  } catch (error) {
    console.error('Profile fetch error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      ERROR_RESPONSE(MESSAGES.SERVER_ERROR, 'PROFILE_ERROR')
    );
  }
});

// Update user profile
router.put('/profile', authenticateToken, async (req, res) => {
  try {
    const allowedUpdates = [
      'firstName', 
      'lastName', 
      'preferences'
    ];
    
    const updates = {};
    Object.keys(req.body).forEach(key => {
      if (allowedUpdates.includes(key)) {
        updates[key] = req.body[key];
      }
    });

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updates,
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(HTTP_STATUS.NOT_FOUND).json(
        ERROR_RESPONSE(MESSAGES.USER_NOT_FOUND, 'USER_NOT_FOUND')
      );
    }

    res.status(HTTP_STATUS.OK).json(
      SUCCESS_RESPONSE(user.getPublicProfile(), 'Profile updated successfully')
    );

  } catch (error) {
    console.error('Profile update error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      ERROR_RESPONSE(MESSAGES.SERVER_ERROR, 'PROFILE_UPDATE_ERROR')
    );
  }
});

// Change password
router.put('/change-password', authenticateToken, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json(
        ERROR_RESPONSE('Current password and new password are required', 'MISSING_PASSWORDS')
      );
    }

    // Find user with password
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(HTTP_STATUS.NOT_FOUND).json(
        ERROR_RESPONSE(MESSAGES.USER_NOT_FOUND, 'USER_NOT_FOUND')
      );
    }

    // Verify current password
    const isCurrentPasswordValid = await user.comparePassword(currentPassword);
    if (!isCurrentPasswordValid) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json(
        ERROR_RESPONSE('Current password is incorrect', 'INVALID_CURRENT_PASSWORD')
      );
    }

    // Update password
    user.password = newPassword; // Will be hashed by pre-save middleware
    await user.save();

    res.status(HTTP_STATUS.OK).json(
      SUCCESS_RESPONSE(null, 'Password changed successfully')
    );

  } catch (error) {
    console.error('Password change error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      ERROR_RESPONSE(MESSAGES.SERVER_ERROR, 'PASSWORD_CHANGE_ERROR')
    );
  }
});

// Get user analysis history
router.get('/analysis-history', authenticateToken, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    // This would typically use the Analysis model
    // For now, return mock data
    const mockHistory = {
      analyses: [
        {
          id: '1',
          productName: 'Classic T-Shirt',
          recommendedSize: 'M',
          confidence: 87,
          date: new Date(Date.now() - 86400000) // 1 day ago
        },
        {
          id: '2',
          productName: 'Slim Jeans',
          recommendedSize: '32',
          confidence: 92,
          date: new Date(Date.now() - 172800000) // 2 days ago
        }
      ],
      pagination: {
        currentPage: parseInt(page),
        totalPages: 1,
        totalItems: 2,
        hasNext: false,
        hasPrev: false
      }
    };

    res.status(HTTP_STATUS.OK).json(
      SUCCESS_RESPONSE(mockHistory)
    );

  } catch (error) {
    console.error('Analysis history error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      ERROR_RESPONSE(MESSAGES.SERVER_ERROR, 'HISTORY_ERROR')
    );
  }
});

// Logout (if using token blacklisting)
router.post('/logout', authenticateToken, async (req, res) => {
  try {
    // In a production app, you might want to blacklist the token
    // For now, we'll just return success
    res.status(HTTP_STATUS.OK).json(
      SUCCESS_RESPONSE(null, MESSAGES.LOGOUT_SUCCESS)
    );

  } catch (error) {
    console.error('Logout error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      ERROR_RESPONSE(MESSAGES.SERVER_ERROR, 'LOGOUT_ERROR')
    );
  }
});

// Delete account
router.delete('/account', authenticateToken, async (req, res) => {
  try {
    const { password } = req.body;

    if (!password) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json(
        ERROR_RESPONSE('Password confirmation required', 'PASSWORD_REQUIRED')
      );
    }

    // Find user and verify password
    const user = await User.findById(req.user._id);
    const isPasswordValid = await user.comparePassword(password);
    
    if (!isPasswordValid) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json(
        ERROR_RESPONSE('Invalid password', 'INVALID_PASSWORD')
      );
    }

    // Delete user account
    await User.findByIdAndDelete(req.user._id);

    res.status(HTTP_STATUS.OK).json(
      SUCCESS_RESPONSE(null, 'Account deleted successfully')
    );

  } catch (error) {
    console.error('Account deletion error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      ERROR_RESPONSE(MESSAGES.SERVER_ERROR, 'ACCOUNT_DELETION_ERROR')
    );
  }
});

// Verify token (for frontend to check if token is still valid)
router.get('/verify', authenticateToken, async (req, res) => {
  try {
    res.status(HTTP_STATUS.OK).json(
      SUCCESS_RESPONSE({
        valid: true,
        user: req.user.getPublicProfile()
      }, 'Token is valid')
    );
  } catch (error) {
    res.status(HTTP_STATUS.UNAUTHORIZED).json(
      ERROR_RESPONSE('Invalid token', 'INVALID_TOKEN')
    );
  }
});

module.exports = router;