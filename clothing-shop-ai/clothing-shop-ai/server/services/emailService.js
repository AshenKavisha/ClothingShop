// server/services/emailService.js
const { createTransporter, emailTemplates, emailConfig } = require('../config/email');

class EmailService {
  constructor() {
    this.transporter = null;
    this.initializeTransporter();
  }

  async initializeTransporter() {
    try {
      this.transporter = createTransporter();
      
      // Verify transporter configuration
      if (process.env.NODE_ENV === 'production') {
        await this.transporter.verify();
        console.log('Email service initialized successfully');
      } else {
        console.log('Email service initialized for development');
      }
    } catch (error) {
      console.error('Error initializing email service:', error);
      console.log('Email functionality will be simulated');
    }
  }

  async sendContactFormNotification(contactData) {
    try {
      if (!this.transporter) {
        return this.simulateEmailSend(contactData, 'contact_notification');
      }

      const template = emailTemplates.contactFormNotification;
      
      const mailOptions = {
        from: emailConfig.from,
        to: emailConfig.adminEmail,
        subject: template.subject,
        html: template.getHtml(contactData),
        text: template.getText(contactData)
      };

      const result = await this.transporter.sendMail(mailOptions);
      
      return {
        success: true,
        messageId: result.messageId,
        type: 'contact_notification',
        timestamp: new Date()
      };
    } catch (error) {
      console.error('Error sending contact form notification:', error);
      throw new Error('Failed to send contact notification');
    }
  }

  async sendAutoReply(contactData) {
    try {
      if (!this.transporter) {
        return this.simulateEmailSend(contactData, 'auto_reply');
      }

      const template = emailTemplates.autoReply;
      
      const mailOptions = {
        from: emailConfig.from,
        to: contactData.email,
        subject: template.subject,
        html: template.getHtml(contactData),
        text: template.getText(contactData)
      };

      const result = await this.transporter.sendMail(mailOptions);
      
      return {
        success: true,
        messageId: result.messageId,
        type: 'auto_reply',
        timestamp: new Date()
      };
    } catch (error) {
      console.error('Error sending auto-reply:', error);
      throw new Error('Failed to send auto-reply');
    }
  }

  async sendWelcomeEmail(userData) {
    try {
      if (!this.transporter) {
        return this.simulateEmailSend(userData, 'welcome');
      }

      const template = this.createWelcomeTemplate(userData);
      
      const mailOptions = {
        from: emailConfig.from,
        to: userData.email,
        subject: template.subject,
        html: template.html,
        text: this.htmlToText(template.html)
      };

      const result = await this.transporter.sendMail(mailOptions);
      
      return {
        success: true,
        messageId: result.messageId,
        type: 'welcome',
        timestamp: new Date()
      };
    } catch (error) {
      console.error('Error sending welcome email:', error);
      throw new Error('Failed to send welcome email');
    }
  }

  async sendPasswordResetEmail(userData, resetToken) {
    try {
      if (!this.transporter) {
        return this.simulateEmailSend(userData, 'password_reset');
      }

      const template = this.createPasswordResetTemplate(userData, resetToken);
      
      const mailOptions = {
        from: emailConfig.from,
        to: userData.email,
        subject: template.subject,
        html: template.html,
        text: this.htmlToText(template.html)
      };

      const result = await this.transporter.sendMail(mailOptions);
      
      return {
        success: true,
        messageId: result.messageId,
        type: 'password_reset',
        timestamp: new Date()
      };
    } catch (error) {
      console.error('Error sending password reset email:', error);
      throw new Error('Failed to send password reset email');
    }
  }

  async sendBulkEmail(recipients, template, data) {
    try {
      const results = [];
      
      for (const recipient of recipients) {
        try {
          const personalizedTemplate = this.personalizeTemplate(template, {
            ...data,
            recipient
          });
          
          const mailOptions = {
            from: emailConfig.from,
            to: recipient.email,
            subject: personalizedTemplate.subject,
            html: personalizedTemplate.html,
            text: this.htmlToText(personalizedTemplate.html)
          };

          if (this.transporter) {
            const result = await this.transporter.sendMail(mailOptions);
            results.push({
              email: recipient.email,
              success: true,
              messageId: result.messageId
            });
          } else {
            results.push({
              email: recipient.email,
              success: true,
              messageId: 'simulated-' + Date.now()
            });
          }
        } catch (error) {
          results.push({
            email: recipient.email,
            success: false,
            error: error.message
          });
        }
        
        // Add delay to prevent rate limiting
        await this.delay(100);
      }
      
      return results;
    } catch (error) {
      console.error('Error sending bulk email:', error);
      throw new Error('Failed to send bulk emails');
    }
  }

  createWelcomeTemplate(userData) {
    return {
      subject: `Welcome to StyleFit AI, ${userData.firstName}!`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #333;">Welcome to StyleFit AI!</h1>
          <p>Hi ${userData.firstName},</p>
          <p>Welcome to StyleFit AI! We're excited to help you find the perfect fit for all your clothing needs.</p>
          
          <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="margin-top: 0;">Get Started:</h3>
            <ul style="padding-left: 20px;">
              <li>📐 Try our AI Size Guide for instant recommendations</li>
              <li>🛍️ Browse our latest collection</li>
              <li>📱 Upload a photo to get your perfect size</li>
            </ul>
          </div>
          
          <p>Our AI technology analyzes your photos to provide accurate size recommendations with 95% accuracy. Say goodbye to returns and hello to perfect fits!</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.CLIENT_URL}/ai" style="background: #007bff; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px;">Try AI Size Guide</a>
          </div>
          
          <p>Best regards,<br>The StyleFit AI Team</p>
        </div>
      `
    };
  }

  createPasswordResetTemplate(userData, resetToken) {
    const resetUrl = `${process.env.CLIENT_URL}/reset-password?token=${resetToken}`;
    
    return {
      subject: 'Reset Your StyleFit AI Password',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #333;">Password Reset Request</h1>
          <p>Hi ${userData.firstName},</p>
          <p>We received a request to reset your password for your StyleFit AI account.</p>
          
          <div style="background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 6px; margin: 20px 0;">
            <p style="margin: 0;"><strong>If you didn't request this, please ignore this email.</strong></p>
          </div>
          
          <p>To reset your password, click the button below:</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}" style="background: #dc3545; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px;">Reset Password</a>
          </div>
          
          <p style="color: #666; font-size: 14px;">This link will expire in 1 hour for security reasons.</p>
          <p style="color: #666; font-size: 14px;">If the button doesn't work, copy and paste this link: ${resetUrl}</p>
          
          <p>Best regards,<br>The StyleFit AI Team</p>
        </div>
      `
    };
  }

  personalizeTemplate(template, data) {
    let personalizedSubject = template.subject;
    let personalizedHtml = template.html;
    
    // Replace placeholders with actual data
    Object.keys(data).forEach(key => {
      const placeholder = `{{${key}}}`;
      personalizedSubject = personalizedSubject.replace(new RegExp(placeholder, 'g'), data[key]);
      personalizedHtml = personalizedHtml.replace(new RegExp(placeholder, 'g'), data[key]);
    });
    
    return {
      subject: personalizedSubject,
      html: personalizedHtml
    };
  }

  htmlToText(html) {
    // Simple HTML to text conversion
    return html
      .replace(/<[^>]*>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .trim();
  }

  simulateEmailSend(data, type) {
    console.log(`📧 [SIMULATED] Email sent - Type: ${type}`);
    console.log(`   To: ${data.email}`);
    console.log(`   Data:`, JSON.stringify(data, null, 2));
    
    return {
      success: true,
      messageId: `simulated-${type}-${Date.now()}`,
      type: type,
      timestamp: new Date(),
      simulated: true
    };
  }

  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async testConnection() {
    try {
      if (!this.transporter) {
        return { success: false, message: 'No transporter configured' };
      }
      
      await this.transporter.verify();
      return { success: true, message: 'Email service is working' };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  getEmailStats() {
    // Return mock stats for now
    return {
      totalSent: 1534,
      successRate: 98.2,
      bounceRate: 1.8,
      lastSent: new Date(),
      types: {
        welcome: 423,
        contact: 156,
        passwordReset: 89,
        notifications: 866
      }
    };
  }
}

module.exports = new EmailService();