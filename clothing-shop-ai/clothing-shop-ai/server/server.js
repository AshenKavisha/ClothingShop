// server/server.js
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

// Import models
const Product = require('./models/Product');

// Import database connection
const connectDB = require('./config/db');

// Import routes
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const aiRoutes = require('./routes/ai');
const contactRoutes = require('./routes/contact');
const giftVoucherRoutes = require('./routes/giftVouchers');

// Import middleware
const { general: generalLimiter } = require('./middleware/rateLimiter');

// Import constants
const { HTTP_STATUS, SUCCESS_RESPONSE, ERROR_RESPONSE } = require('./utils/constants');

const app = express();
const PORT = process.env.PORT || 5000;

// Ensure upload directories exist
const ensureUploadDirs = () => {
  const dirs = [
    path.join(__dirname, 'uploads'),
    path.join(__dirname, 'uploads/photos'),
    path.join(__dirname, 'uploads/temp')
  ];
  
  dirs.forEach(dir => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
      console.log(`Created directory: ${dir}`);
    }
  });
};

// Create upload directories
ensureUploadDirs();

// Security middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// CORS configuration
app.use(cors({
  origin: function(origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    // In development, be more permissive
    if (process.env.NODE_ENV === 'development') {
      // Allow localhost on any port and common development URLs
      if (origin.includes('localhost') || origin.includes('127.0.0.1') || origin.includes('192.168.')) {
        return callback(null, true);
      }
    }
    
    const allowedOrigins = [
      process.env.CLIENT_URL || 'http://localhost:3000',
      'http://localhost:3000',
      'http://127.0.0.1:3000',
      'http://localhost:3001', // Additional port for development
      'http://127.0.0.1:3001'
    ];
    
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      console.log(`CORS blocked origin: ${origin}`); // Log for debugging
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'Origin', 'X-Requested-With']
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Request logging middleware (development)
if (process.env.NODE_ENV === 'development') {
  app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.originalUrl}`);
    next();
  });
}

// Apply general rate limiting to all routes
app.use(generalLimiter);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(HTTP_STATUS.OK).json(
    SUCCESS_RESPONSE({
      status: 'OK',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || 'development',
      version: '1.0.0'
    }, 'StyleFit AI Server is running')
  );
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/gift-vouchers', giftVoucherRoutes);

// API documentation endpoint
app.get('/api', (req, res) => {
  res.status(HTTP_STATUS.OK).json(
    SUCCESS_RESPONSE({
      message: 'StyleFit AI API',
      version: '1.0.0',
      documentation: 'https://api-docs.stylefitai.com',
      endpoints: {
        auth: '/api/auth',
        products: '/api/products',
        ai: '/api/ai',
        contact: '/api/contact'
      },
      features: [
        'User authentication and registration',
        'Product management and search',
        'AI-powered size recommendations',
        'Contact form handling',
        'Image upload and processing'
      ]
    })
  );
});

// Catch-all for undefined API routes
app.use('/api/*', (req, res) => {
  res.status(HTTP_STATUS.NOT_FOUND).json(
    ERROR_RESPONSE('API endpoint not found', 'ENDPOINT_NOT_FOUND')
  );
});

// Global error handling middleware
app.use((error, req, res, next) => {
  console.error('Global error handler:', error);

  // Handle specific error types
  if (error.name === 'ValidationError') {
    return res.status(HTTP_STATUS.BAD_REQUEST).json(
      ERROR_RESPONSE('Validation error', 'VALIDATION_ERROR', error.message)
    );
  }

  if (error.name === 'CastError') {
    return res.status(HTTP_STATUS.BAD_REQUEST).json(
      ERROR_RESPONSE('Invalid ID format', 'INVALID_ID')
    );
  }

  if (error.code === 11000) {
    return res.status(HTTP_STATUS.CONFLICT).json(
      ERROR_RESPONSE('Duplicate entry', 'DUPLICATE_ERROR')
    );
  }

  if (error.message === 'Not allowed by CORS') {
    return res.status(HTTP_STATUS.FORBIDDEN).json(
      ERROR_RESPONSE('CORS policy violation', 'CORS_ERROR')
    );
  }

  // Default server error
  res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
    ERROR_RESPONSE('Internal server error', 'SERVER_ERROR')
  );
});

// 404 handler for non-API routes
app.use('*', (req, res) => {
  res.status(HTTP_STATUS.NOT_FOUND).json(
    ERROR_RESPONSE('Route not found', 'ROUTE_NOT_FOUND')
  );
});

// Graceful shutdown handler
const gracefulShutdown = (signal) => {
  console.log(`\nReceived ${signal}. Starting graceful shutdown...`);
  
  server.close((err) => {
    if (err) {
      console.error('Error during graceful shutdown:', err);
      process.exit(1);
    }
    
    console.log('Server closed successfully');
    process.exit(0);
  });
  
  // Force shutdown after 10 seconds
  setTimeout(() => {
    console.error('Forced shutdown after timeout');
    process.exit(1);
  }, 10000);
};

// Auto-seed products if none exist
const seedProductsIfEmpty = async () => {
  try {
    const productCount = await Product.countDocuments();
    
    if (productCount === 0) {
      console.log('📦 No products found, seeding database...');
      
      const fs = require('fs').promises;
      const path = require('path');
      const dataPath = path.join(__dirname, 'data/products.json');
      const productsData = JSON.parse(await fs.readFile(dataPath, 'utf-8'));
      
      const products = await Product.insertMany(productsData);
      console.log(`✅ Successfully seeded ${products.length} products`);
    } else {
      console.log(`📦 Found ${productCount} products in database`);
    }
  } catch (error) {
    console.error('❌ Error seeding products:', error.message);
  }
};

// Initialize server
const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDB();
    
    // Auto-seed products if database is empty
    await seedProductsIfEmpty();
    
    // Start Express server
    const server = app.listen(PORT, () => {
      console.log('\n🚀 StyleFit AI Server Started Successfully!');
      console.log('=====================================');
      console.log(`📍 Server running on port: ${PORT}`);
      console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🔗 Health check: http://localhost:${PORT}/health`);
      console.log(`📚 API base URL: http://localhost:${PORT}/api`);
      console.log(`🎯 Client URL: ${process.env.CLIENT_URL || 'http://localhost:3000'}`);
      console.log('=====================================\n');
      
      if (process.env.NODE_ENV === 'development') {
        console.log('🔧 Development mode active');
        console.log('📝 Request logging enabled');
        console.log('🧪 Test endpoints available\n');
      }
    });

    // Handle graceful shutdown
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    return server;
    
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

// Start the server
const server = startServer();

module.exports = app;