// server/routes/products.js
const express = require('express');
const Product = require('../models/Product');
const { optionalAuth, authenticateToken, requireAdmin } = require('../middleware/auth');
const { validateProduct, validateObjectId, validatePagination, validateSearch, validateCategory } = require('../middleware/validation');
const { general: generalLimiter, search: searchLimiter } = require('../middleware/rateLimiter');
const { HTTP_STATUS, MESSAGES, SUCCESS_RESPONSE, ERROR_RESPONSE, PAGINATION } = require('../utils/constants');
const { parsePaginationParams, generatePagination } = require('../utils/helpers');
const fs = require('fs').promises;
const path = require('path');

const router = express.Router();

// Get all products with pagination and filtering
router.get('/', generalLimiter, validatePagination, async (req, res) => {
  try {
    const { page, limit, skip } = parsePaginationParams(req.query);
    const { category, gender, brand, minPrice, maxPrice, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;

    // Build filter object
    const filter = { isActive: true };
    
    if (category) filter.category = category.toLowerCase();
    if (gender) filter.gender = gender.toLowerCase();
    if (brand) filter.brand = new RegExp(brand, 'i'); // Case insensitive
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = parseFloat(minPrice);
      if (maxPrice) filter.price.$lte = parseFloat(maxPrice);
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    // Execute query
    const [products, total] = await Promise.all([
      Product.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Product.countDocuments(filter)
    ]);

    // Generate pagination info
    const pagination = generatePagination(page, limit, total);

    res.status(HTTP_STATUS.OK).json(
      SUCCESS_RESPONSE({
        products,
        pagination
      })
    );

  } catch (error) {
    console.error('Get products error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      ERROR_RESPONSE(MESSAGES.SERVER_ERROR, 'PRODUCTS_FETCH_ERROR')
    );
  }
});

// Get products by category
router.get('/category/:category', generalLimiter, validateCategory, validatePagination, async (req, res) => {
  try {
    const { category } = req.params;
    const { page, limit, skip } = parsePaginationParams(req.query);

    const [products, total] = await Promise.all([
      Product.findByCategory(category)
        .skip(skip)
        .limit(limit)
        .lean(),
      Product.countDocuments({ category: category.toLowerCase(), isActive: true })
    ]);

    const pagination = generatePagination(page, limit, total);

    res.status(HTTP_STATUS.OK).json(
      SUCCESS_RESPONSE({
        products,
        pagination,
        category
      })
    );

  } catch (error) {
    console.error('Get products by category error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      ERROR_RESPONSE(MESSAGES.SERVER_ERROR, 'CATEGORY_FETCH_ERROR')
    );
  }
});

// Search products
router.get('/search', searchLimiter, validateSearch, validatePagination, async (req, res) => {
  try {
    const { q: query } = req.query;
    const { page, limit, skip } = parsePaginationParams(req.query);

    const [products, total] = await Promise.all([
      Product.search(query)
        .skip(skip)
        .limit(limit)
        .lean(),
      Product.find({ $text: { $search: query }, isActive: true }).countDocuments()
    ]);

    const pagination = generatePagination(page, limit, total);

    res.status(HTTP_STATUS.OK).json(
      SUCCESS_RESPONSE({
        products,
        pagination,
        query
      })
    );

  } catch (error) {
    console.error('Search products error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      ERROR_RESPONSE(MESSAGES.SERVER_ERROR, 'SEARCH_ERROR')
    );
  }
});

// Get single product by ID
router.get('/:id', generalLimiter, validateObjectId(), async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).lean();

    if (!product || !product.isActive) {
      return res.status(HTTP_STATUS.NOT_FOUND).json(
        ERROR_RESPONSE(MESSAGES.PRODUCT_NOT_FOUND, 'PRODUCT_NOT_FOUND')
      );
    }

    res.status(HTTP_STATUS.OK).json(
      SUCCESS_RESPONSE(product)
    );

  } catch (error) {
    console.error('Get product error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      ERROR_RESPONSE(MESSAGES.SERVER_ERROR, 'PRODUCT_FETCH_ERROR')
    );
  }
});

// Get featured products
router.get('/featured/list', generalLimiter, async (req, res) => {
  try {
    const { limit = 8 } = req.query;

    // First try to get products with high ratings
    let products = await Product.find({ 
      isActive: true,
      'rating.average': { $gte: 4.0 }
    })
      .sort({ 'rating.average': -1, aiAnalysisCount: -1 })
      .limit(parseInt(limit))
      .lean();

    // If no highly rated products, get any active products
    if (products.length === 0) {
      products = await Product.find({ isActive: true })
        .sort({ aiAnalysisCount: -1, createdAt: -1 })
        .limit(parseInt(limit))
        .lean();
    }

    res.status(HTTP_STATUS.OK).json(
      SUCCESS_RESPONSE(products)
    );

  } catch (error) {
    console.error('Get featured products error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      ERROR_RESPONSE(MESSAGES.SERVER_ERROR, 'FEATURED_PRODUCTS_ERROR')
    );
  }
});

// Get product categories
router.get('/categories/list', generalLimiter, async (req, res) => {
  try {
    const categories = await Product.distinct('category', { isActive: true });
    
    // Get product count for each category
    const categoriesWithCount = await Promise.all(
      categories.map(async (category) => {
        const count = await Product.countDocuments({ category, isActive: true });
        return { category, count };
      })
    );

    res.status(HTTP_STATUS.OK).json(
      SUCCESS_RESPONSE(categoriesWithCount)
    );

  } catch (error) {
    console.error('Get categories error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      ERROR_RESPONSE(MESSAGES.SERVER_ERROR, 'CATEGORIES_ERROR')
    );
  }
});

// Admin routes (require authentication and admin role)

// Create new product
router.post('/', authenticateToken, requireAdmin, validateProduct, async (req, res) => {
  try {
    const product = new Product(req.body);
    await product.save();

    res.status(HTTP_STATUS.CREATED).json(
      SUCCESS_RESPONSE(product, 'Product created successfully')
    );

  } catch (error) {
    console.error('Create product error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      ERROR_RESPONSE(MESSAGES.SERVER_ERROR, 'PRODUCT_CREATE_ERROR')
    );
  }
});

// Update product
router.put('/:id', authenticateToken, requireAdmin, validateObjectId(), async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!product) {
      return res.status(HTTP_STATUS.NOT_FOUND).json(
        ERROR_RESPONSE(MESSAGES.PRODUCT_NOT_FOUND, 'PRODUCT_NOT_FOUND')
      );
    }

    res.status(HTTP_STATUS.OK).json(
      SUCCESS_RESPONSE(product, 'Product updated successfully')
    );

  } catch (error) {
    console.error('Update product error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      ERROR_RESPONSE(MESSAGES.SERVER_ERROR, 'PRODUCT_UPDATE_ERROR')
    );
  }
});

// Delete product (soft delete)
router.delete('/:id', authenticateToken, requireAdmin, validateObjectId(), async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!product) {
      return res.status(HTTP_STATUS.NOT_FOUND).json(
        ERROR_RESPONSE(MESSAGES.PRODUCT_NOT_FOUND, 'PRODUCT_NOT_FOUND')
      );
    }

    res.status(HTTP_STATUS.OK).json(
      SUCCESS_RESPONSE(null, 'Product deleted successfully')
    );

  } catch (error) {
    console.error('Delete product error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      ERROR_RESPONSE(MESSAGES.SERVER_ERROR, 'PRODUCT_DELETE_ERROR')
    );
  }
});

// Seed products from JSON file (development only)
router.post('/seed/data', authenticateToken, requireAdmin, async (req, res) => {
  try {
    if (process.env.NODE_ENV === 'production') {
      return res.status(HTTP_STATUS.FORBIDDEN).json(
        ERROR_RESPONSE('Seeding not allowed in production', 'SEEDING_FORBIDDEN')
      );
    }

    // Read products data
    const dataPath = path.join(__dirname, '../data/products.json');
    const productsData = JSON.parse(await fs.readFile(dataPath, 'utf-8'));

    // Clear existing products
    await Product.deleteMany({});

    // Insert new products
    const products = await Product.insertMany(productsData);

    res.status(HTTP_STATUS.OK).json(
      SUCCESS_RESPONSE({
        count: products.length,
        products: products.slice(0, 5) // Return first 5 for confirmation
      }, 'Products seeded successfully')
    );

  } catch (error) {
    console.error('Seed products error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      ERROR_RESPONSE(MESSAGES.SERVER_ERROR, 'SEED_ERROR')
    );
  }
});

// Get product analytics
router.get('/analytics/stats', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const stats = await Product.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: null,
          totalProducts: { $sum: 1 },
          averagePrice: { $avg: '$price' },
          totalStock: { $sum: '$stock' },
          averageRating: { $avg: '$rating.average' },
          totalAnalyses: { $sum: '$aiAnalysisCount' }
        }
      }
    ]);

    const categoryStats = await Product.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          averagePrice: { $avg: '$price' },
          totalStock: { $sum: '$stock' }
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
    console.error('Product analytics error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      ERROR_RESPONSE(MESSAGES.SERVER_ERROR, 'ANALYTICS_ERROR')
    );
  }
});

module.exports = router;