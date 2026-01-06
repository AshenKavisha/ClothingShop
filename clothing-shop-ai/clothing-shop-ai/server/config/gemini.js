// server/config/gemini.js
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Get the Gemini model for image analysis (with vision capabilities)
const getVisionModel = () => {
  return genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
};

// Get the Gemini model for text generation
const getTextModel = () => {
  return genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
};

// Configuration settings for AI analysis
const aiConfig = {
  temperature: 0.7,
  topK: 40,
  topP: 0.95,
  maxOutputTokens: 1024,
};

// Prompts for size analysis
const prompts = {
  bodyAnalysis: `You are an expert fashion sizing AI. Analyze this photo to determine body measurements and recommend clothing sizes.

Please analyze the person's body proportions in this photo and provide:
1. Body type classification (must be one of: slim, athletic, average, curvy, plus-size, apple, pear, hourglass, rectangle, inverted-triangle)
2. Key measurements estimation (chest/bust, waist, hips if visible)
3. Size recommendation reasoning

Focus on visible proportions and clothing fit indicators. Be professional and respectful.`,

  sizeRecommendation: (productType, availableSizes) => `
Based on the body analysis, recommend the best size from these available options: ${availableSizes.join(', ')}

For ${productType}, consider:
- Fit preference (slim, regular, loose)
- Brand sizing standards
- Comfort and mobility

Provide:
1. Primary size recommendation
2. Confidence level (0-100%)
3. Alternative sizes if applicable
4. Reasoning for the recommendation

Format as JSON with: recommendedSize, confidence, alternatives, reasons
`
};

// Helper function to prepare image for analysis
const prepareImageForAnalysis = (imageBuffer, mimeType) => {
  return {
    inlineData: {
      data: imageBuffer.toString('base64'),
      mimeType: mimeType
    }
  };
};

module.exports = {
  getVisionModel,
  getTextModel,
  aiConfig,
  prompts,
  prepareImageForAnalysis
};