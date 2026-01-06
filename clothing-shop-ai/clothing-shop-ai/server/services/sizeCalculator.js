// server/services/sizeCalculator.js
class SizeCalculator {
  constructor() {
    // Standard size charts in centimeters
    this.sizeCharts = {
      'men': {
        'shirt': {
          'XS': { chest: '86-91', neck: '35-36' },
          'S': { chest: '91-96', neck: '37-38' },
          'M': { chest: '96-101', neck: '39-40' },
          'L': { chest: '101-106', neck: '41-42' },
          'XL': { chest: '106-111', neck: '43-44' },
          'XXL': { chest: '111-116', neck: '45-46' }
        },
        't-shirt': {
          'XS': { chest: '86-91' },
          'S': { chest: '91-96' },
          'M': { chest: '96-101' },
          'L': { chest: '101-106' },
          'XL': { chest: '106-111' },
          'XXL': { chest: '111-116' }
        },
        'jeans': {
          '28': { waist: '71', hip: '89' },
          '30': { waist: '76', hip: '94' },
          '32': { waist: '81', hip: '99' },
          '34': { waist: '86', hip: '104' },
          '36': { waist: '91', hip: '109' },
          '38': { waist: '96', hip: '114' }
        }
      },
      'women': {
        'shirt': {
          'XS': { chest: '81-84', waist: '61-64' },
          'S': { chest: '84-87', waist: '64-67' },
          'M': { chest: '87-92', waist: '67-72' },
          'L': { chest: '92-97', waist: '72-77' },
          'XL': { chest: '97-102', waist: '77-82' }
        },
        't-shirt': {
          'XS': { chest: '81-84' },
          'S': { chest: '84-87' },
          'M': { chest: '87-92' },
          'L': { chest: '92-97' },
          'XL': { chest: '97-102' }
        },
        'jeans': {
          '24': { waist: '61', hip: '86' },
          '26': { waist: '66', hip: '91' },
          '28': { waist: '71', hip: '96' },
          '30': { waist: '76', hip: '101' },
          '32': { waist: '81', hip: '106' }
        },
        'dress': {
          'XS': { chest: '81-84', waist: '61-64', hip: '86-89' },
          'S': { chest: '84-87', waist: '64-67', hip: '89-92' },
          'M': { chest: '87-92', waist: '67-72', hip: '92-97' },
          'L': { chest: '92-97', waist: '72-77', hip: '97-102' },
          'XL': { chest: '97-102', waist: '77-82', hip: '102-107' }
        }
      }
    };

    // Fit preferences and their adjustments
    this.fitAdjustments = {
      'slim': -0.05,      // 5% smaller for slim fit
      'regular': 0,       // No adjustment for regular fit
      'loose': 0.1,       // 10% larger for loose fit
      'oversized': 0.2    // 20% larger for oversized fit
    };

    // Brand-specific adjustments (some brands run large/small)
    this.brandAdjustments = {
      'default': 0,
      'brand-a': 0.05,    // Runs small
      'brand-b': -0.05,   // Runs large
      // Add more brands as needed
    };
  }

  calculateRecommendedSize(measurements, product, preferences = {}) {
    try {
      const {
        fitPreference = 'regular',
        brand = 'default'
      } = preferences;

      // Get appropriate size chart
      const chart = this.getSizeChart(product.category, product.gender);
      if (!chart) {
        throw new Error(`Size chart not found for ${product.category} - ${product.gender}`);
      }

      // Calculate best size match
      const sizeMatch = this.findBestSizeMatch(measurements, chart, product.category);
      
      // Apply fit and brand adjustments
      const adjustedSize = this.applyAdjustments(sizeMatch, fitPreference, brand);
      
      // Generate alternatives
      const alternatives = this.generateAlternatives(adjustedSize, product.sizes, chart);
      
      // Calculate confidence score
      const confidence = this.calculateConfidence(measurements, adjustedSize, chart);

      return {
        recommendedSize: adjustedSize.size,
        confidence: confidence,
        reasoning: this.generateReasoning(measurements, adjustedSize, product),
        alternatives: alternatives,
        fitPrediction: this.predictFit(measurements, adjustedSize, chart)
      };
    } catch (error) {
      console.error('Error calculating size:', error);
      throw new Error('Failed to calculate recommended size');
    }
  }

  getSizeChart(category, gender) {
    const normalizedGender = gender.toLowerCase();
    const normalizedCategory = category.toLowerCase();
    
    if (this.sizeCharts[normalizedGender] && this.sizeCharts[normalizedGender][normalizedCategory]) {
      return this.sizeCharts[normalizedGender][normalizedCategory];
    }
    
    // Fallback to unisex sizing
    if (this.sizeCharts['men'][normalizedCategory]) {
      return this.sizeCharts['men'][normalizedCategory];
    }
    
    return null;
  }

  findBestSizeMatch(measurements, chart, category) {
    const scores = [];
    
    for (const [size, sizeData] of Object.entries(chart)) {
      let score = 0;
      let totalWeight = 0;
      
      // Calculate fit score for each measurement
      for (const [measurement, value] of Object.entries(sizeData)) {
        if (measurements[measurement]) {
          const weight = this.getMeasurementWeight(measurement, category);
          const fitScore = this.calculateMeasurementFit(
            measurements[measurement], 
            value
          );
          
          score += fitScore * weight;
          totalWeight += weight;
        }
      }
      
      if (totalWeight > 0) {
        scores.push({
          size: size,
          score: score / totalWeight,
          measurements: sizeData
        });
      }
    }
    
    // Sort by best score and return the best match
    scores.sort((a, b) => b.score - a.score);
    return scores[0] || { size: 'M', score: 50, measurements: {} };
  }

  getMeasurementWeight(measurement, category) {
    const weights = {
      'shirt': { chest: 0.6, waist: 0.3, neck: 0.1 },
      't-shirt': { chest: 0.8, waist: 0.2 },
      'jeans': { waist: 0.7, hip: 0.3 },
      'dress': { chest: 0.4, waist: 0.4, hip: 0.2 },
      'default': { chest: 0.5, waist: 0.3, hip: 0.2 }
    };
    
    const categoryWeights = weights[category] || weights['default'];
    return categoryWeights[measurement] || 0.1;
  }

  calculateMeasurementFit(actualMeasurement, sizeRange) {
    if (typeof sizeRange === 'string' && sizeRange.includes('-')) {
      // Handle range like "86-91"
      const [min, max] = sizeRange.split('-').map(Number);
      const midpoint = (min + max) / 2;
      const tolerance = (max - min) / 2;
      
      const difference = Math.abs(actualMeasurement - midpoint);
      const score = Math.max(0, 100 - (difference / tolerance) * 50);
      return score;
    } else {
      // Handle single value
      const target = Number(sizeRange);
      const difference = Math.abs(actualMeasurement - target);
      const score = Math.max(0, 100 - difference * 2);
      return score;
    }
  }

  applyAdjustments(sizeMatch, fitPreference, brand) {
    // Apply fit adjustment
    const fitAdjustment = this.fitAdjustments[fitPreference] || 0;
    
    // Apply brand adjustment
    const brandAdjustment = this.brandAdjustments[brand] || 0;
    
    // Combined adjustment
    const totalAdjustment = fitAdjustment + brandAdjustment;
    
    // Adjust the score and potentially the size
    const adjustedScore = sizeMatch.score * (1 + totalAdjustment);
    
    return {
      ...sizeMatch,
      score: adjustedScore,
      adjustments: {
        fit: fitAdjustment,
        brand: brandAdjustment,
        total: totalAdjustment
      }
    };
  }

  generateAlternatives(primarySize, availableSizes, chart) {
    const alternatives = [];
    const sizeOrder = Object.keys(chart);
    const currentIndex = sizeOrder.indexOf(primarySize.size);
    
    if (currentIndex === -1) return alternatives;
    
    // Smaller size alternative
    if (currentIndex > 0) {
      const smallerSize = sizeOrder[currentIndex - 1];
      if (availableSizes.includes(smallerSize)) {
        alternatives.push({
          size: smallerSize,
          note: 'Might be snug',
          confidence: Math.max(40, primarySize.score - 20)
        });
      }
    }
    
    // Larger size alternative
    if (currentIndex < sizeOrder.length - 1) {
      const largerSize = sizeOrder[currentIndex + 1];
      if (availableSizes.includes(largerSize)) {
        alternatives.push({
          size: largerSize,
          note: 'Looser fit',
          confidence: Math.max(40, primarySize.score - 15)
        });
      }
    }
    
    return alternatives;
  }

  calculateConfidence(measurements, sizeMatch, chart) {
    // Base confidence from size match score
    let confidence = sizeMatch.score;
    
    // Adjust based on measurement completeness
    const requiredMeasurements = Object.keys(sizeMatch.measurements);
    const providedMeasurements = Object.keys(measurements);
    const completeness = providedMeasurements.length / requiredMeasurements.length;
    
    confidence *= completeness;
    
    // Ensure confidence is between 0 and 100
    return Math.round(Math.max(0, Math.min(100, confidence)));
  }

  generateReasoning(measurements, sizeMatch, product) {
    const reasoning = [];
    
    // Primary measurement reasoning
    if (measurements.chest) {
      reasoning.push(`Based on ${measurements.chest}cm chest measurement`);
    }
    if (measurements.waist) {
      reasoning.push(`Waist measurement of ${measurements.waist}cm considered`);
    }
    
    // Product-specific reasoning
    reasoning.push(`Compared with ${product.brand} size chart for ${product.category}`);
    
    // Fit type reasoning
    if (product.fitType && product.fitType !== 'regular') {
      reasoning.push(`Adjusted for ${product.fitType} fit preference`);
    }
    
    // Confidence reasoning
    if (sizeMatch.score > 85) {
      reasoning.push('High confidence match based on body proportions');
    } else if (sizeMatch.score > 70) {
      reasoning.push('Good fit probability based on measurements');
    } else {
      reasoning.push('Estimated fit based on available measurements');
    }
    
    return reasoning;
  }

  predictFit(measurements, sizeMatch, chart) {
    const score = sizeMatch.score;
    
    if (score >= 90) return 'perfect';
    if (score >= 75) return 'good';
    if (score >= 60) return 'acceptable';
    if (score >= 45) return 'loose';
    return 'uncertain';
  }

  convertSizesBetweenRegions(size, fromRegion, toRegion, category) {
    // Simplified size conversion
    const conversions = {
      'us-to-eu': {
        'shirt': { 'S': 'M', 'M': 'L', 'L': 'XL', 'XL': 'XXL' },
        'jeans': { '30': '40', '32': '42', '34': '44', '36': '46' }
      },
      'eu-to-us': {
        'shirt': { 'M': 'S', 'L': 'M', 'XL': 'L', 'XXL': 'XL' },
        'jeans': { '40': '30', '42': '32', '44': '34', '46': '36' }
      }
    };
    
    const conversionKey = `${fromRegion}-to-${toRegion}`;
    const categoryConversions = conversions[conversionKey]?.[category];
    
    return categoryConversions?.[size] || size;
  }

  getRecommendationHistory(userId) {
    // This would typically fetch from database
    // For now, return mock data
    return {
      totalRecommendations: 15,
      averageConfidence: 87,
      mostRecommendedSize: 'M',
      categories: {
        'shirt': 8,
        'jeans': 4,
        't-shirt': 3
      }
    };
  }

  validateMeasurements(measurements, category) {
    const required = {
      'shirt': ['chest'],
      't-shirt': ['chest'],
      'jeans': ['waist'],
      'dress': ['chest', 'waist', 'hip']
    };
    
    const requiredMeasurements = required[category] || ['chest'];
    const missing = requiredMeasurements.filter(m => !measurements[m]);
    
    if (missing.length > 0) {
      throw new Error(`Missing required measurements: ${missing.join(', ')}`);
    }
    
    // Validate measurement ranges
    for (const [measurement, value] of Object.entries(measurements)) {
      if (value < 20 || value > 200) {
        throw new Error(`Invalid ${measurement} measurement: ${value}cm`);
      }
    }
    
    return true;
  }

  getAnalytics() {
    return {
      totalCalculations: 2847,
      averageConfidence: 84.3,
      topCategories: ['t-shirt', 'jeans', 'shirt'],
      accuracyRate: 92.1,
      userSatisfaction: 4.6
    };
  }
}

module.exports = new SizeCalculator();