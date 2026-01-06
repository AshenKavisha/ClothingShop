// server/middleware/upload.js
const multer = require('multer');
const path = require('path');
const { HTTP_STATUS, ERROR_RESPONSE } = require('../utils/constants');

// Configure multer for memory storage
const storage = multer.memoryStorage();

// File filter for images only
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error('Only image files are allowed (jpeg, jpg, png, gif, webp)'));
  }
};

// Create multer upload instance
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: fileFilter
});

// Middleware for handling single file upload in memory
const handleMemoryUpload = upload.single('photo');

// Error handling middleware for upload errors
const handleUploadError = (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(HTTP_STATUS.BAD_REQUEST).json(
        ERROR_RESPONSE('File too large. Maximum size is 10MB.')
      );
    }
    if (error.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(HTTP_STATUS.BAD_REQUEST).json(
        ERROR_RESPONSE('Unexpected field name. Use "photo" as field name.')
      );
    }
  }
  
  if (error.message.includes('Only image files are allowed')) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json(
      ERROR_RESPONSE('Only image files are allowed (jpeg, jpg, png, gif, webp)')
    );
  }

  next(error);
};

// Middleware to validate uploaded file
const validateUploadedFile = (req, res, next) => {
  if (!req.file) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json(
      ERROR_RESPONSE('Photo is required')
    );
  }

  // Additional validation
  if (!req.file.buffer || req.file.buffer.length === 0) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json(
      ERROR_RESPONSE('Invalid or corrupted file')
    );
  }

  next();
};

// Middleware for handling multiple file uploads (if needed in future)
const handleMultipleUpload = (fieldName, maxCount = 5) => {
  return upload.array(fieldName, maxCount);
};

// Middleware for handling file uploads to disk (if needed)
const diskStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/photos/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const handleDiskUpload = multer({
  storage: diskStorage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: fileFilter
}).single('photo');

module.exports = {
  handleMemoryUpload,
  handleUploadError,
  validateUploadedFile,
  handleMultipleUpload,
  handleDiskUpload,
  upload
};