// server/utils/constants.js

// HTTP Status Codes
const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503
};

// API Response Messages
const MESSAGES = {
  // Success Messages
  SUCCESS: 'Operation completed successfully',
  USER_CREATED: 'User account created successfully',
  LOGIN_SUCCESS: 'Login successful',
  LOGOUT_SUCCESS: 'Logout successful',
  EMAIL_SENT: 'Email sent successfully',
  FILE_UPLOADED: 'File uploaded successfully',
  ANALYSIS_COMPLETE: 'AI analysis completed successfully',
  CONTACT_SENT: 'Contact message sent successfully',
  
  // Error Messages
  VALIDATION_ERROR: 'Validation failed',
  UNAUTHORIZED: 'Authentication required',
  FORBIDDEN: 'Access forbidden',
  NOT_FOUND: 'Resource not found',
  USER_NOT_FOUND: 'User not found',
  PRODUCT_NOT_FOUND: 'Product not found',
  EMAIL_EXISTS: 'Email already exists',
  INVALID_CREDENTIALS: 'Invalid email or password',
  TOKEN_EXPIRED: 'Token has expired',
  FILE_TOO_LARGE: 'File size exceeds limit',
  INVALID_FILE_TYPE: 'Invalid file type',
  AI_ANALYSIS_FAILED: 'AI analysis failed',
  RATE_LIMIT_EXCEEDED: 'Rate limit exceeded',
  SERVER_ERROR: 'Internal server error'
};

// User Roles
const USER_ROLES = {
  ADMIN: 'admin',
  USER: 'user',
  PREMIUM: 'premium'
};

// Product Categories
const PRODUCT_CATEGORIES = {
  TSHIRT: 't-shirt',
  SHIRT: 'shirt',
  JEANS: 'jeans',
  PANTS: 'pants',
  SHORTS: 'shorts',
  HOODIE: 'hoodie',
  POLO: 'polo',
  DRESS: 'dress',
  JACKET: 'jacket',
  SHOES: 'shoes'
};

// Gender Types
const GENDER_TYPES = {
  MEN: 'men',
  WOMEN: 'women',
  UNISEX: 'unisex'
};

// Fit Types
const FIT_TYPES = {
  SLIM: 'slim',
  REGULAR: 'regular',
  LOOSE: 'loose',
  OVERSIZED: 'oversized'
};

// Contact Categories
const CONTACT_CATEGORIES = {
  GENERAL: 'general',
  SUPPORT: 'support',
  BUG_REPORT: 'bug-report',
  FEATURE_REQUEST: 'feature-request',
  BUSINESS: 'business'
};

// Contact Status
const CONTACT_STATUS = {
  NEW: 'new',
  IN_PROGRESS: 'in-progress',
  RESOLVED: 'resolved',
  CLOSED: 'closed'
};

// Priority Levels
const PRIORITY_LEVELS = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  URGENT: 'urgent'
};

// Analysis Status
const ANALYSIS_STATUS = {
  PROCESSING: 'processing',
  COMPLETED: 'completed',
  FAILED: 'failed',
  EXPIRED: 'expired'
};

// Body Types
const BODY_TYPES = {
  SLIM: 'slim',
  ATHLETIC: 'athletic',
  AVERAGE: 'average',
  CURVY: 'curvy',
  PLUS_SIZE: 'plus-size'
};

// Fit Predictions
const FIT_PREDICTIONS = {
  TOO_TIGHT: 'too-tight',
  SNUG: 'snug',
  PERFECT: 'perfect',
  LOOSE: 'loose',
  TOO_LOOSE: 'too-loose'
};

// File Upload Limits
const FILE_LIMITS = {
  MAX_SIZE: 10 * 1024 * 1024, // 10MB
  ALLOWED_TYPES: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
  MAX_FILES: 1
};

// AI Configuration
const AI_CONFIG = {
  MAX_PROCESSING_TIME: 30000, // 30 seconds
  MIN_CONFIDENCE_THRESHOLD: 40,
  HIGH_CONFIDENCE_THRESHOLD: 80,
  RETRY_ATTEMPTS: 3
};

// Cache Keys
const CACHE_KEYS = {
  PRODUCTS: 'products',
  PRODUCT_CATEGORIES: 'product_categories',
  SIZE_CHARTS: 'size_charts',
  USER_ANALYSIS: 'user_analysis',
  AI_STATS: 'ai_stats'
};

// Cache TTL (Time To Live) in seconds
const CACHE_TTL = {
  SHORT: 300,     // 5 minutes
  MEDIUM: 1800,   // 30 minutes
  LONG: 3600,     // 1 hour
  VERY_LONG: 86400 // 24 hours
};

// Rate Limit Windows
const RATE_LIMITS = {
  GENERAL: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100
  },
  AUTH: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5
  },
  AI_ANALYSIS: {
    windowMs: 10 * 60 * 1000, // 10 minutes
    max: 10
  },
  CONTACT: {
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 3
  },
  UPLOAD: {
    windowMs: 5 * 60 * 1000, // 5 minutes
    max: 20
  }
};

// Database Collections
const COLLECTIONS = {
  USERS: 'users',
  PRODUCTS: 'products',
  ANALYSES: 'analyses',
  CONTACTS: 'contacts'
};

// Email Types
const EMAIL_TYPES = {
  WELCOME: 'welcome',
  PASSWORD_RESET: 'password_reset',
  CONTACT_CONFIRMATION: 'contact_confirmation',
  CONTACT_NOTIFICATION: 'contact_notification',
  AI_ANALYSIS_COMPLETE: 'ai_analysis_complete'
};

// Notification Types
const NOTIFICATION_TYPES = {
  EMAIL: 'email',
  PUSH: 'push',
  SMS: 'sms',
  IN_APP: 'in_app'
};

// Size Standards
const SIZE_STANDARDS = {
  US: 'us',
  EU: 'eu',
  UK: 'uk',
  ASIA: 'asia'
};

// Measurement Units
const MEASUREMENT_UNITS = {
  CM: 'cm',
  INCHES: 'inches'
};

// API Versions
const API_VERSIONS = {
  V1: 'v1',
  V2: 'v2'
};

// Environment Types
const ENVIRONMENTS = {
  DEVELOPMENT: 'development',
  STAGING: 'staging',
  PRODUCTION: 'production',
  TEST: 'test'
};

// Log Levels
const LOG_LEVELS = {
  ERROR: 'error',
  WARN: 'warn',
  INFO: 'info',
  DEBUG: 'debug'
};

// Time Periods
const TIME_PERIODS = {
  HOUR: 3600,
  DAY: 86400,
  WEEK: 604800,
  MONTH: 2592000,
  YEAR: 31536000
};

// Currency Codes
const CURRENCIES = {
  USD: 'USD',
  EUR: 'EUR',
  GBP: 'GBP',
  JPY: 'JPY'
};

// Default Pagination
const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  MAX_LIMIT: 100
};

// Image Processing
const IMAGE_PROCESSING = {
  THUMBNAIL_SIZES: {
    SMALL: 150,
    MEDIUM: 300,
    LARGE: 600
  },
  QUALITY: {
    LOW: 60,
    MEDIUM: 80,
    HIGH: 95
  },
  MAX_DIMENSIONS: {
    WIDTH: 2048,
    HEIGHT: 2048
  }
};

// Regex Patterns
const REGEX_PATTERNS = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE: /^\+?[\d\s\-\(\)]+$/,
  STRONG_PASSWORD: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
  SLUG: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
  HEX_COLOR: /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/
};

// Error Codes
const ERROR_CODES = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  AUTHENTICATION_ERROR: 'AUTHENTICATION_ERROR',
  AUTHORIZATION_ERROR: 'AUTHORIZATION_ERROR',
  NOT_FOUND_ERROR: 'NOT_FOUND_ERROR',
  DUPLICATE_ERROR: 'DUPLICATE_ERROR',
  FILE_UPLOAD_ERROR: 'FILE_UPLOAD_ERROR',
  AI_PROCESSING_ERROR: 'AI_PROCESSING_ERROR',
  DATABASE_ERROR: 'DATABASE_ERROR',
  EXTERNAL_API_ERROR: 'EXTERNAL_API_ERROR',
  RATE_LIMIT_ERROR: 'RATE_LIMIT_ERROR'
};

// Success Response Template
const SUCCESS_RESPONSE = (data = null, message = MESSAGES.SUCCESS) => ({
  success: true,
  message,
  data,
  timestamp: new Date().toISOString()
});

// Error Response Template
const ERROR_RESPONSE = (message = MESSAGES.SERVER_ERROR, code = ERROR_CODES.VALIDATION_ERROR, details = null) => ({
  success: false,
  message,
  error: code,
  details,
  timestamp: new Date().toISOString()
});

module.exports = {
  HTTP_STATUS,
  MESSAGES,
  USER_ROLES,
  PRODUCT_CATEGORIES,
  GENDER_TYPES,
  FIT_TYPES,
  CONTACT_CATEGORIES,
  CONTACT_STATUS,
  PRIORITY_LEVELS,
  ANALYSIS_STATUS,
  BODY_TYPES,
  FIT_PREDICTIONS,
  FILE_LIMITS,
  AI_CONFIG,
  CACHE_KEYS,
  CACHE_TTL,
  RATE_LIMITS,
  COLLECTIONS,
  EMAIL_TYPES,
  NOTIFICATION_TYPES,
  SIZE_STANDARDS,
  MEASUREMENT_UNITS,
  API_VERSIONS,
  ENVIRONMENTS,
  LOG_LEVELS,
  TIME_PERIODS,
  CURRENCIES,
  PAGINATION,
  IMAGE_PROCESSING,
  REGEX_PATTERNS,
  ERROR_CODES,
  SUCCESS_RESPONSE,
  ERROR_RESPONSE
};