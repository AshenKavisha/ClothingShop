// server/middleware/rateLimiter.js
const rateLimit = require('express-rate-limit');

// General API rate limiter
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again later.',
    error: 'RATE_LIMIT_EXCEEDED'
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});

// Strict rate limiter for authentication endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 auth requests per windowMs
  message: {
    success: false,
    message: 'Too many authentication attempts, please try again later.',
    error: 'AUTH_RATE_LIMIT_EXCEEDED'
  },
  skipSuccessfulRequests: true, // Don't count successful requests
});

// Contact form rate limiter
const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // limit each IP to 3 contact form submissions per hour
  message: {
    success: false,
    message: 'Too many contact form submissions, please try again later.',
    error: 'CONTACT_RATE_LIMIT_EXCEEDED'
  },
});

// AI analysis rate limiter
const aiLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 10, // limit each IP to 10 AI analysis requests per 10 minutes
  message: {
    success: false,
    message: 'Too many AI analysis requests, please try again later.',
    error: 'AI_RATE_LIMIT_EXCEEDED'
  },
});

// File upload rate limiter
const uploadLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 20, // limit each IP to 20 upload requests per 5 minutes
  message: {
    success: false,
    message: 'Too many file uploads, please try again later.',
    error: 'UPLOAD_RATE_LIMIT_EXCEEDED'
  },
});

// Password reset rate limiter
const passwordResetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // limit each IP to 3 password reset requests per hour
  message: {
    success: false,
    message: 'Too many password reset attempts, please try again later.',
    error: 'PASSWORD_RESET_RATE_LIMIT_EXCEEDED'
  },
});

// Search rate limiter
const searchLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 30, // limit each IP to 30 search requests per minute
  message: {
    success: false,
    message: 'Too many search requests, please slow down.',
    error: 'SEARCH_RATE_LIMIT_EXCEEDED'
  },
});

// Create custom rate limiter with dynamic limits
const createCustomLimiter = (options = {}) => {
  const defaults = {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100,
    message: {
      success: false,
      message: 'Rate limit exceeded, please try again later.',
      error: 'RATE_LIMIT_EXCEEDED'
    },
    standardHeaders: true,
    legacyHeaders: false,
  };

  return rateLimit({ ...defaults, ...options });
};

// Advanced rate limiter with user-based limits
const createUserBasedLimiter = (options = {}) => {
  return rateLimit({
    windowMs: options.windowMs || 15 * 60 * 1000,
    max: options.max || 100,
    keyGenerator: (req) => {
      // Use user ID if authenticated, otherwise use IP
      if (req.user && req.user._id) {
        return `user_${req.user._id}`;
      }
      return req.ip;
    },
    message: options.message || {
      success: false,
      message: 'Rate limit exceeded, please try again later.',
      error: 'RATE_LIMIT_EXCEEDED'
    },
    standardHeaders: true,
    legacyHeaders: false,
  });
};

// Rate limiter for premium users (higher limits)
const premiumUserLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: (req) => {
    // Higher limits for premium users
    if (req.user && req.user.role === 'premium') {
      return 500;
    }
    if (req.user && req.user.role === 'admin') {
      return 1000;
    }
    return 100; // Default limit
  },
  keyGenerator: (req) => {
    if (req.user && req.user._id) {
      return `user_${req.user._id}`;
    }
    return req.ip;
  },
  message: {
    success: false,
    message: 'Rate limit exceeded, please try again later.',
    error: 'RATE_LIMIT_EXCEEDED'
  },
});

// Skip rate limiting for certain conditions
const skipRateLimit = (req) => {
  // Skip for admin users
  if (req.user && req.user.role === 'admin') {
    return true;
  }
  
  // Skip for localhost in development
  if (process.env.NODE_ENV === 'development' && 
      (req.ip === '127.0.0.1' || req.ip === '::1')) {
    return true;
  }
  
  // Skip for certain user agents (like monitoring tools)
  const userAgent = req.get('User-Agent') || '';
  if (userAgent.includes('monitoring') || userAgent.includes('health-check')) {
    return true;
  }
  
  return false;
};

// Add skip function to all limiters
const addSkipLogic = (limiter) => {
  const originalSkip = limiter.skip;
  limiter.skip = (req, res) => {
    if (skipRateLimit(req)) {
      return true;
    }
    return originalSkip ? originalSkip(req, res) : false;
  };
  return limiter;
};

// Apply skip logic to all limiters
const enhancedLimiters = {
  general: addSkipLogic(generalLimiter),
  auth: addSkipLogic(authLimiter),
  contact: addSkipLogic(contactLimiter),
  ai: addSkipLogic(aiLimiter),
  upload: addSkipLogic(uploadLimiter),
  passwordReset: addSkipLogic(passwordResetLimiter),
  search: addSkipLogic(searchLimiter),
  premium: addSkipLogic(premiumUserLimiter)
};

module.exports = {
  ...enhancedLimiters,
  createCustomLimiter,
  createUserBasedLimiter,
  skipRateLimit
};