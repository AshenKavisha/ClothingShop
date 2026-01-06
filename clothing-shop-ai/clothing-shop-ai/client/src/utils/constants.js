// API Configuration
export const API_CONFIG = {
  BASE_URL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  TIMEOUT: 10000,
  UPLOAD_TIMEOUT: 30000,
};

// Design System Colors
export const COLORS = {
  primary: {
    50: '#f8fafc',
    100: '#f1f5f9',
    200: '#e2e8f0',
    300: '#cbd5e1',
    400: '#94a3b8',
    500: '#64748b',
    600: '#475569',
  },
  accent: {
    50: '#faf5ff',
    100: '#f3e8ff',
    200: '#e9d5ff',
    300: '#d8b4fe',
    400: '#c084fc',
    500: '#a855f7',
  },
  soft: {
    blue: '#e0f2fe',
    green: '#f0fdf4',
    pink: '#fdf2f8',
    yellow: '#fefce8',
    gray: '#f9fafb',
  },
  status: {
    success: '#10b981',
    warning: '#f59e0b',
    error: '#ef4444',
    info: '#3b82f6',
  }
};

// Product Categories
export const PRODUCT_CATEGORIES = {
  TSHIRT: 't-shirt',
  SHIRT: 'shirt',
  JEANS: 'jeans',
  PANTS: 'pants',
  SHORTS: 'shorts',
  HOODIE: 'hoodie',
  POLO: 'polo',
  DRESS: 'dress',
  JACKET: 'jacket',
};

// Size Charts
export const SIZE_CHARTS = {
  [PRODUCT_CATEGORIES.TSHIRT]: {
    XS: { chest: '32-34', length: '26' },
    S: { chest: '34-36', length: '27' },
    M: { chest: '38-40', length: '28' },
    L: { chest: '42-44', length: '29' },
    XL: { chest: '46-48', length: '30' },
    XXL: { chest: '50-52', length: '31' },
  },
  [PRODUCT_CATEGORIES.SHIRT]: {
    S: { chest: '35-37', neck: '14-14.5' },
    M: { chest: '38-40', neck: '15-15.5' },
    L: { chest: '41-43', neck: '16-16.5' },
    XL: { chest: '44-46', neck: '17-17.5' },
    XXL: { chest: '47-49', neck: '18-18.5' },
  },
  [PRODUCT_CATEGORIES.JEANS]: {
    28: { waist: '28', inseam: '30-34' },
    30: { waist: '30', inseam: '30-34' },
    32: { waist: '32', inseam: '30-34' },
    34: { waist: '34', inseam: '30-34' },
    36: { waist: '36', inseam: '30-34' },
    38: { waist: '38', inseam: '30-34' },
  },
};

// AI Analysis Configuration
export const AI_CONFIG = {
  SUPPORTED_IMAGE_TYPES: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  MIN_IMAGE_WIDTH: 200,
  MIN_IMAGE_HEIGHT: 200,
  ANALYSIS_TIMEOUT: 30000, // 30 seconds
  CONFIDENCE_THRESHOLD: {
    HIGH: 80,
    MEDIUM: 60,
    LOW: 40,
  },
};

// Photo Upload Guidelines
export const PHOTO_GUIDELINES = {
  UPPER_BODY: [
    'Stand straight facing the camera',
    'Wear fitted clothing for accurate measurements',
    'Ensure good lighting and clear visibility',
    'Include full torso from shoulders to waist',
    'Keep arms at your sides',
  ],
  LOWER_BODY: [
    'Stand straight with feet together',
    'Wear fitted pants or shorts',
    'Include full view from waist to knees',
    'Ensure good lighting and clear visibility',
    'Face the camera directly',
  ],
};

// Body Measurement Categories
export const BODY_PARTS = {
  UPPER: {
    categories: [PRODUCT_CATEGORIES.TSHIRT, PRODUCT_CATEGORIES.SHIRT, PRODUCT_CATEGORIES.HOODIE, PRODUCT_CATEGORIES.POLO, PRODUCT_CATEGORIES.JACKET],
    measurements: ['chest', 'shoulders', 'sleeve_length'],
    photo_type: 'upper_body',
  },
  LOWER: {
    categories: [PRODUCT_CATEGORIES.JEANS, PRODUCT_CATEGORIES.PANTS, PRODUCT_CATEGORIES.SHORTS],
    measurements: ['waist', 'hips', 'inseam'],
    photo_type: 'lower_body',
  },
  FULL: {
    categories: [PRODUCT_CATEGORIES.DRESS],
    measurements: ['chest', 'waist', 'hips', 'length'],
    photo_type: 'full_body',
  },
};

// Navigation Links
export const NAV_LINKS = [
  { name: 'Home', path: '/', icon: 'home' },
  { name: 'Products', path: '/products', icon: 'shopping-bag' },
  { name: 'AI Size Guide', path: '/ai', icon: 'sparkles' },
  { name: 'About', path: '/about', icon: 'info-circle' },
];

// Form Validation Rules
export const VALIDATION_RULES = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PASSWORD_MIN_LENGTH: 6,
  NAME_MIN_LENGTH: 2,
  PHONE: /^\+?[\d\s\-\(\)]+$/,
};

// Error Messages
export const ERROR_MESSAGES = {
  REQUIRED_FIELD: 'This field is required',
  INVALID_EMAIL: 'Please enter a valid email address',
  PASSWORD_TOO_SHORT: 'Password must be at least 6 characters',
  PASSWORDS_DONT_MATCH: 'Passwords do not match',
  INVALID_FILE_TYPE: 'Please upload a valid image file (JPEG, PNG, WebP)',
  FILE_TOO_LARGE: 'File size must be less than 10MB',
  NETWORK_ERROR: 'Network error. Please check your connection.',
  ANALYSIS_FAILED: 'AI analysis failed. Please try again.',
  UPLOAD_FAILED: 'Failed to upload image. Please try again.',
};

// Success Messages
export const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: 'Welcome back! Login successful.',
  REGISTER_SUCCESS: 'Account created successfully! Please verify your email.',
  PHOTO_UPLOADED: 'Photo uploaded successfully!',
  ANALYSIS_COMPLETE: 'Size recommendation ready!',
  PROFILE_UPDATED: 'Profile updated successfully.',
};

// Loading States
export const LOADING_STATES = {
  IDLE: 'idle',
  LOADING: 'loading',
  SUCCESS: 'success',
  ERROR: 'error',
};

// Local Storage Keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'stylefit_auth_token',
  USER_PROFILE: 'stylefit_user_profile',
  CART_ITEMS: 'stylefit_cart_items',
  RECENT_SEARCHES: 'stylefit_recent_searches',
  PREFERENCES: 'stylefit_preferences',
};

// App Configuration
export const APP_CONFIG = {
  NAME: 'StyleFit AI',
  VERSION: '1.0.0',
  DESCRIPTION: 'AI-powered size recommendations for perfect fit shopping',
  AUTHOR: 'University Computer Science Project',
  CONTACT_EMAIL: 'support@stylefitai.com',
  SOCIAL_LINKS: {
    github: 'https://github.com/username/stylefit-ai',
    linkedin: 'https://linkedin.com/in/username',
  },
};

// Feature Flags
export const FEATURES = {
  AI_RECOMMENDATION: true,
  SOCIAL_LOGIN: true,
  GUEST_CHECKOUT: true,
  WISHLIST: false,
  REVIEWS: false,
  CHAT_SUPPORT: false,
};

// Animation Durations (in milliseconds)
export const ANIMATIONS = {
  FAST: 150,
  NORMAL: 300,
  SLOW: 500,
  VERY_SLOW: 1000,
};

// Responsive Breakpoints
export const BREAKPOINTS = {
  SM: '640px',
  MD: '768px',
  LG: '1024px',
  XL: '1280px',
  '2XL': '1536px',
};

export default {
  API_CONFIG,
  COLORS,
  PRODUCT_CATEGORIES,
  SIZE_CHARTS,
  AI_CONFIG,
  PHOTO_GUIDELINES,
  BODY_PARTS,
  NAV_LINKS,
  VALIDATION_RULES,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
  LOADING_STATES,
  STORAGE_KEYS,
  APP_CONFIG,
  FEATURES,
  ANIMATIONS,
  BREAKPOINTS,
};