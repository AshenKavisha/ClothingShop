// server/models/Product.js
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
    maxlength: [100, 'Product name cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Product description is required'],
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  category: {
    type: String,
    required: [true, 'Product category is required'],
    enum: ['t-shirt', 'shirt', 'jeans', 'pants', 'shorts', 'hoodie', 'polo', 'dress', 'jacket', 'shoes'],
    lowercase: true
  },
  price: {
    type: Number,
    required: [true, 'Product price is required'],
    min: [0, 'Price cannot be negative']
  },
  currency: {
    type: String,
    default: 'USD',
    enum: ['USD', 'EUR', 'GBP']
  },
  sizes: [{
    type: String,
    required: true
  }],
  colors: [{
    name: String,
    hexCode: String
  }],
  images: [{
    url: {
      type: String,
      required: true
    },
    alt: String,
    isPrimary: {
      type: Boolean,
      default: false
    }
  }],
  brand: {
    type: String,
    required: [true, 'Brand is required'],
    trim: true
  },
  material: {
    type: String,
    trim: true
  },
  careInstructions: [{
    type: String
  }],
  features: [{
    type: String
  }],
  sizeChart: {
    type: Map,
    of: {
      chest: Number,
      waist: Number,
      hips: Number,
      length: Number,
      inseam: Number,
      neck: Number
    }
  },
  fitType: {
    type: String,
    enum: ['slim', 'regular', 'loose', 'oversized'],
    default: 'regular'
  },
  gender: {
    type: String,
    enum: ['men', 'women', 'unisex'],
    required: true
  },
  tags: [{
    type: String,
    lowercase: true
  }],
  stock: {
    type: Number,
    required: true,
    min: [0, 'Stock cannot be negative'],
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  },
  rating: {
    average: {
      type: Number,
      min: 0,
      max: 5,
      default: 0
    },
    count: {
      type: Number,
      default: 0
    }
  },
  aiAnalysisCount: {
    type: Number,
    default: 0
  },
  popularSizes: [{
    size: String,
    count: {
      type: Number,
      default: 0
    }
  }]
}, {
  timestamps: true
});

// Indexes for better query performance
productSchema.index({ category: 1 });
productSchema.index({ brand: 1 });
productSchema.index({ price: 1 });
productSchema.index({ 'rating.average': -1 });
productSchema.index({ createdAt: -1 });
productSchema.index({ tags: 1 });
productSchema.index({ isActive: 1 });

// Text index for search functionality
productSchema.index({
  name: 'text',
  description: 'text',
  brand: 'text',
  tags: 'text'
});

// Virtual for primary image
productSchema.virtual('primaryImage').get(function() {
  const primary = this.images.find(img => img.isPrimary);
  return primary || this.images[0] || null;
});

// Instance method to get available sizes
productSchema.methods.getAvailableSizes = function() {
  return this.sizes.filter(size => this.stock > 0);
};

// Instance method to check if size is available
productSchema.methods.isSizeAvailable = function(size) {
  return this.sizes.includes(size) && this.stock > 0;
};

// Static method to find products by category
productSchema.statics.findByCategory = function(category) {
  return this.find({ 
    category: category.toLowerCase(), 
    isActive: true 
  }).sort({ createdAt: -1 });
};

// Static method for search
productSchema.statics.search = function(query) {
  return this.find(
    { 
      $text: { $search: query },
      isActive: true 
    },
    { score: { $meta: 'textScore' } }
  ).sort({ score: { $meta: 'textScore' } });
};

// Middleware to update aiAnalysisCount
productSchema.methods.incrementAnalysisCount = function() {
  this.aiAnalysisCount += 1;
  return this.save();
};

// Ensure virtual fields are serialized
productSchema.set('toJSON', {
  virtuals: true,
  transform: function(doc, ret) {
    delete ret.__v;
    return ret;
  }
});

module.exports = mongoose.model('Product', productSchema);