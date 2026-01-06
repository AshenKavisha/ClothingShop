// server/services/imageProcessor.js
const sharp = require('sharp');
const path = require('path');
const fs = require('fs').promises;
const { v4: uuidv4 } = require('uuid');

class ImageProcessor {
  constructor() {
    this.supportedFormats = ['jpeg', 'jpg', 'png', 'webp'];
    this.maxFileSize = 10 * 1024 * 1024; // 10MB
    this.thumbnailSizes = {
      small: 150,
      medium: 300,
      large: 600
    };
  }

  async processUploadedImage(file, options = {}) {
    try {
      const {
        resize = true,
        generateThumbnails = false,
        optimize = true,
        watermark = false
      } = options;

      // Validate file
      this.validateImage(file);

      // Generate unique filename
      const processedFilename = this.generateFilename(file.originalname);
      const outputPath = path.join(__dirname, '../uploads/photos', processedFilename);

      let processedBuffer;

      if (file.buffer) {
        // File is in memory
        processedBuffer = await this.processImageBuffer(file.buffer, {
          resize,
          optimize,
          watermark
        });
      } else {
        // File is on disk
        const inputBuffer = await fs.readFile(file.path);
        processedBuffer = await this.processImageBuffer(inputBuffer, {
          resize,
          optimize,
          watermark
        });
        
        // Clean up original file
        await fs.unlink(file.path).catch(err => 
          console.error('Error deleting original file:', err)
        );
      }

      // Save processed image
      await fs.writeFile(outputPath, processedBuffer);

      // Generate thumbnails if requested
      let thumbnails = {};
      if (generateThumbnails) {
        thumbnails = await this.generateThumbnails(processedBuffer, processedFilename);
      }

      // Get image metadata
      const metadata = await sharp(processedBuffer).metadata();

      return {
        filename: processedFilename,
        originalName: file.originalname,
        path: outputPath,
        size: processedBuffer.length,
        width: metadata.width,
        height: metadata.height,
        format: metadata.format,
        thumbnails,
        processed: true
      };
    } catch (error) {
      console.error('Error processing image:', error);
      throw new Error(`Image processing failed: ${error.message}`);
    }
  }

  async processImageBuffer(buffer, options = {}) {
    const { resize = true, optimize = true, watermark = false } = options;

    let processor = sharp(buffer);

    // Resize image if requested
    if (resize) {
      processor = processor.resize(800, 800, {
        fit: 'inside',
        withoutEnlargement: true
      });
    }

    // Add watermark if requested
    if (watermark) {
      processor = await this.addWatermark(processor);
    }

    // Optimize image
    if (optimize) {
      processor = processor.jpeg({
        quality: 85,
        progressive: true
      });
    }

    return await processor.toBuffer();
  }

  async generateThumbnails(imageBuffer, filename) {
    const thumbnails = {};
    const baseFilename = path.parse(filename).name;

    for (const [size, dimension] of Object.entries(this.thumbnailSizes)) {
      try {
        const thumbnailBuffer = await sharp(imageBuffer)
          .resize(dimension, dimension, {
            fit: 'cover',
            position: 'center'
          })
          .jpeg({ quality: 80 })
          .toBuffer();

        const thumbnailFilename = `${baseFilename}_${size}.jpg`;
        const thumbnailPath = path.join(__dirname, '../uploads/photos', thumbnailFilename);
        
        await fs.writeFile(thumbnailPath, thumbnailBuffer);
        
        thumbnails[size] = {
          filename: thumbnailFilename,
          path: thumbnailPath,
          size: thumbnailBuffer.length,
          dimension: dimension
        };
      } catch (error) {
        console.error(`Error generating ${size} thumbnail:`, error);
      }
    }

    return thumbnails;
  }

  async addWatermark(processor) {
    try {
      // Create a simple text watermark
      const watermarkSvg = Buffer.from(`
        <svg width="200" height="50">
          <text x="10" y="30" font-family="Arial" font-size="20" fill="rgba(255,255,255,0.6)">
            StyleFit AI
          </text>
        </svg>
      `);

      return processor.composite([{
        input: watermarkSvg,
        gravity: 'southeast'
      }]);
    } catch (error) {
      console.error('Error adding watermark:', error);
      return processor; // Return original if watermark fails
    }
  }

  async optimizeForAI(imageBuffer) {
    try {
      // Optimize image specifically for AI analysis
      const optimizedBuffer = await sharp(imageBuffer)
        .resize(512, 512, {
          fit: 'inside',
          withoutEnlargement: true
        })
        .normalize() // Enhance contrast
        .sharpen() // Enhance edges
        .jpeg({
          quality: 90,
          progressive: true
        })
        .toBuffer();

      return optimizedBuffer;
    } catch (error) {
      console.error('Error optimizing image for AI:', error);
      return imageBuffer; // Return original if optimization fails
    }
  }

  async extractImageMetadata(buffer) {
    try {
      const metadata = await sharp(buffer).metadata();
      
      return {
        width: metadata.width,
        height: metadata.height,
        format: metadata.format,
        size: metadata.size,
        density: metadata.density,
        hasAlpha: metadata.hasAlpha,
        channels: metadata.channels,
        colorspace: metadata.space
      };
    } catch (error) {
      console.error('Error extracting metadata:', error);
      return null;
    }
  }

  async cropToRegion(buffer, region) {
    try {
      const { x, y, width, height } = region;
      
      const croppedBuffer = await sharp(buffer)
        .extract({ left: x, top: y, width, height })
        .toBuffer();

      return croppedBuffer;
    } catch (error) {
      console.error('Error cropping image:', error);
      throw new Error('Failed to crop image');
    }
  }

  async enhanceImage(buffer, enhancements = {}) {
    try {
      const {
        brightness = 1.0,
        contrast = 1.0,
        saturation = 1.0,
        sharpen = false,
        normalize = false
      } = enhancements;

      let processor = sharp(buffer);

      // Apply enhancements
      if (normalize) {
        processor = processor.normalize();
      }

      if (brightness !== 1.0 || contrast !== 1.0 || saturation !== 1.0) {
        processor = processor.modulate({
          brightness: brightness,
          saturation: saturation
        });
      }

      if (sharpen) {
        processor = processor.sharpen();
      }

      return await processor.toBuffer();
    } catch (error) {
      console.error('Error enhancing image:', error);
      return buffer; // Return original if enhancement fails
    }
  }

  validateImage(file) {
    // Check file size
    const size = file.size || file.buffer?.length || 0;
    if (size > this.maxFileSize) {
      throw new Error(`File too large. Maximum size is ${this.maxFileSize / 1024 / 1024}MB`);
    }

    // Check file type
    if (!this.isValidImageType(file.mimetype)) {
      throw new Error(`Invalid file type. Supported formats: ${this.supportedFormats.join(', ')}`);
    }

    return true;
  }

  isValidImageType(mimeType) {
    const validTypes = [
      'image/jpeg',
      'image/jpg', 
      'image/png',
      'image/webp'
    ];
    return validTypes.includes(mimeType);
  }

  generateFilename(originalName) {
    const extension = path.extname(originalName);
    const timestamp = Date.now();
    const uniqueId = uuidv4().split('-')[0];
    return `${timestamp}-${uniqueId}${extension}`;
  }

  async deleteImage(filename) {
    try {
      const imagePath = path.join(__dirname, '../uploads/photos', filename);
      await fs.unlink(imagePath);
      
      // Also delete thumbnails if they exist
      const baseFilename = path.parse(filename).name;
      for (const size of Object.keys(this.thumbnailSizes)) {
        const thumbnailPath = path.join(__dirname, '../uploads/photos', `${baseFilename}_${size}.jpg`);
        await fs.unlink(thumbnailPath).catch(() => {}); // Ignore errors for thumbnails
      }
      
      return true;
    } catch (error) {
      console.error('Error deleting image:', error);
      return false;
    }
  }

  async cleanupOldImages(maxAgeHours = 24) {
    try {
      const photosDir = path.join(__dirname, '../uploads/photos');
      const files = await fs.readdir(photosDir);
      const now = Date.now();
      const maxAge = maxAgeHours * 60 * 60 * 1000;

      let cleaned = 0;
      for (const file of files) {
        try {
          const filePath = path.join(photosDir, file);
          const stats = await fs.stat(filePath);
          
          if (now - stats.mtime.getTime() > maxAge) {
            await fs.unlink(filePath);
            cleaned++;
          }
        } catch (error) {
          console.error(`Error processing file ${file}:`, error);
        }
      }

      console.log(`Cleaned up ${cleaned} old images`);
      return cleaned;
    } catch (error) {
      console.error('Error during image cleanup:', error);
      return 0;
    }
  }

  getProcessingStats() {
    return {
      supportedFormats: this.supportedFormats,
      maxFileSize: this.maxFileSize,
      thumbnailSizes: this.thumbnailSizes,
      lastCleanup: new Date()
    };
  }
}

module.exports = new ImageProcessor();