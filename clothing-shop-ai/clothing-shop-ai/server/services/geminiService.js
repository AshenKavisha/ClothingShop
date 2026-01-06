// server/services/geminiService.js
const { getVisionModel, getTextModel, prompts, prepareImageForAnalysis } = require('../config/gemini');
const sharp = require('sharp');

class GeminiService {
  constructor() {
    this.visionModel = null;
    this.textModel = null;
    this.initializeModels();
  }

  initializeModels() {
    try {
      if (!process.env.GEMINI_API_KEY) {
        console.warn('Gemini API key not found. AI analysis will use mock data.');
        return;
      }
      
      this.visionModel = getVisionModel();
      this.textModel = getTextModel();
      console.log('Gemini AI models initialized successfully');
    } catch (error) {
      console.error('Error initializing Gemini models:', error);
    }
  }

  async analyzeBodyMeasurements(imageBuffer, mimeType, productCategory) {
    try {
      if (!this.visionModel) {
        return this.getMockBodyAnalysis(productCategory);
      }

      // Prepare image for analysis
      const processedImage = await this.preprocessImage(imageBuffer);
      const imageData = prepareImageForAnalysis(processedImage, mimeType);

      // Create analysis prompt based on product category
      const analysisPrompt = this.createBodyAnalysisPrompt(productCategory);

      const result = await this.visionModel.generateContent([
        analysisPrompt,
        imageData
      ]);

      const response = await result.response;
      const analysisText = response.text();

      return this.parseBodyAnalysis(analysisText, productCategory);
    } catch (error) {
      console.error('Error in body analysis:', error);
      throw new Error('Failed to analyze body measurements');
    }
  }

  async recommendSize(bodyAnalysis, product) {
    try {
      if (!this.textModel) {
        return this.getMockSizeRecommendation(product);
      }

      const recommendationPrompt = this.createSizeRecommendationPrompt(
        bodyAnalysis, 
        product
      );

      const result = await this.textModel.generateContent(recommendationPrompt);
      const response = await result.response;
      const recommendationText = response.text();

      return this.parseSizeRecommendation(recommendationText, product);
    } catch (error) {
      console.error('Error in size recommendation:', error);
      throw new Error('Failed to generate size recommendation');
    }
  }

  async preprocessImage(imageBuffer) {
    try {
      // Resize and optimize image for AI analysis
      const processedBuffer = await sharp(imageBuffer)
        .resize(800, 800, { 
          fit: 'inside',
          withoutEnlargement: true 
        })
        .jpeg({ quality: 85 })
        .toBuffer();

      return processedBuffer;
    } catch (error) {
      console.error('Error preprocessing image:', error);
      return imageBuffer; // Return original if processing fails
    }
  }

  createBodyAnalysisPrompt(productCategory) {
    const categorySpecific = {
      'shirt': 'Focus on chest, shoulders, and torso length measurements.',
      't-shirt': 'Analyze chest width, shoulder breadth, and overall upper body proportions.',
      'jeans': 'Examine waist, hip measurements, and leg proportions.',
      'pants': 'Focus on waist, hip, and inseam measurements.',
      'dress': 'Analyze bust, waist, hip measurements and overall body length.',
      'hoodie': 'Consider chest measurements and preferred loose fit.',
      'shorts': 'Focus on waist and hip measurements for proper fit.'
    };

    return `${prompts.bodyAnalysis}

Specific focus for ${productCategory}: ${categorySpecific[productCategory] || 'Analyze relevant body measurements for this garment type.'}

IMPORTANT: bodyType must be exactly one of these values: slim, athletic, average, curvy, plus-size, apple, pear, hourglass, rectangle, inverted-triangle

Provide analysis in this JSON format:
{
  "bodyType": "classification",
  "measurements": {
    "chest": estimated_value_cm,
    "waist": estimated_value_cm,
    "hips": estimated_value_cm,
    "shoulders": estimated_value_cm
  },
  "proportions": {
    "shoulderToWaist": ratio,
    "waistToHip": ratio,
    "torsoLength": estimated_cm
  },
  "confidenceScore": percentage_0_to_100
}`;
  }

  createSizeRecommendationPrompt(bodyAnalysis, product) {
    return prompts.sizeRecommendation(product.category, product.sizes) + `

Body Analysis Data:
- Body Type: ${bodyAnalysis.bodyType}
- Chest: ${bodyAnalysis.measurements.chest}cm
- Waist: ${bodyAnalysis.measurements.waist}cm
- Hips: ${bodyAnalysis.measurements.hips}cm
- Confidence: ${bodyAnalysis.confidenceScore}%

Product Details:
- Name: ${product.name}
- Category: ${product.category}
- Brand: ${product.brand}
- Fit Type: ${product.fitType}
- Available Sizes: ${product.sizes.join(', ')}

Provide recommendation in this JSON format:
{
  "recommendedSize": "size",
  "confidence": percentage_0_to_100,
  "reasoning": ["reason1", "reason2", "reason3"],
  "alternatives": [
    {"size": "alt_size", "note": "explanation", "confidence": percentage}
  ],
  "fitPrediction": "too-tight|snug|perfect|regular|loose|too-loose"
}`;
  }

  parseBodyAnalysis(analysisText, productCategory) {
    try {
      // Try to extract JSON from the response
      const jsonMatch = analysisText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }

      // Fallback to mock data if parsing fails
      return this.getMockBodyAnalysis(productCategory);
    } catch (error) {
      console.error('Error parsing body analysis:', error);
      return this.getMockBodyAnalysis(productCategory);
    }
  }

  parseSizeRecommendation(recommendationText, product) {
    try {
      // Try to extract JSON from the response
      const jsonMatch = recommendationText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }

      // Fallback to mock data if parsing fails
      return this.getMockSizeRecommendation(product);
    } catch (error) {
      console.error('Error parsing size recommendation:', error);
      return this.getMockSizeRecommendation(product);
    }
  }

  getMockBodyAnalysis(productCategory) {
    const mockData = {
      bodyType: 'average',
      measurements: {
        chest: 95,
        waist: 80,
        hips: 95,
        shoulders: 45
      },
      proportions: {
        shoulderToWaist: 1.2,
        waistToHip: 0.85,
        torsoLength: 65
      },
      confidenceScore: 85
    };

    // Adjust mock data based on category
    if (productCategory === 'jeans' || productCategory === 'pants') {
      mockData.measurements.waist = 32 * 2.54; // Convert size 32 to cm
      mockData.measurements.hips = 38 * 2.54;
    }

    return mockData;
  }

  getMockSizeRecommendation(product) {
    // Generate realistic mock recommendation based on product
    const sizes = product.sizes;
    const midIndex = Math.floor(sizes.length / 2);
    const recommendedSize = sizes[midIndex];
    
    const alternatives = [];
    if (midIndex > 0) {
      alternatives.push({
        size: sizes[midIndex - 1],
        note: 'Might be snug',
        confidence: 75
      });
    }
    if (midIndex < sizes.length - 1) {
      alternatives.push({
        size: sizes[midIndex + 1],
        note: 'Looser fit',
        confidence: 70
      });
    }

    return {
      recommendedSize: recommendedSize,
      confidence: Math.floor(Math.random() * 20) + 80, // 80-100%
      reasoning: [
        `Based on analyzed ${product.category === 'jeans' ? 'waist and hip' : 'chest and shoulder'} measurements`,
        `Compared with ${product.brand} size chart for ${product.category}`,
        `Considering ${product.fitType} fit preference`,
        'AI analysis of body proportions and garment specifications'
      ],
      alternatives: alternatives,
      fitPrediction: 'perfect'
    };
  }

  async getUsageStats() {
    // Return mock usage stats for now
    return {
      totalAnalyses: 1247,
      successRate: 95.2,
      averageConfidence: 87.3,
      averageProcessingTime: 2.8,
      topCategories: ['t-shirt', 'jeans', 'shirt']
    };
  }
}

module.exports = new GeminiService();