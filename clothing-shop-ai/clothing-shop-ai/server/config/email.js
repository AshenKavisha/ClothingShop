// server/config/email.js
const nodemailer = require('nodemailer');

// Email configuration
const emailConfig = {
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: process.env.EMAIL_PORT || 587,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  },
  from: process.env.EMAIL_FROM || process.env.EMAIL_USER || 'noreply@clothingshop.com',
  adminEmail: process.env.ADMIN_EMAIL || process.env.EMAIL_USER || 'admin@clothingshop.com'
};

// Create email transporter
const createTransporter = () => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.log('Email credentials not configured, using test account');
    // Return a mock transporter for development
    return {
      sendMail: async (mailOptions) => {
        console.log('Mock email sent:', {
          to: mailOptions.to,
          subject: mailOptions.subject,
          text: mailOptions.text?.substring(0, 100) + '...'
        });
        return { messageId: 'mock-' + Date.now() };
      },
      verify: async () => true
    };
  }

  return nodemailer.createTransport(emailConfig);
};

// Email templates
const emailTemplates = {
  welcome: {
    subject: 'Welcome to StyleFit AI!',
    getHtml: (data) => `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 0; border-radius: 15px; overflow: hidden;">
        <!-- Header with Logo -->
        <div style="background: linear-gradient(135deg, #2ecc71 0%, #27ae60 100%); padding: 30px; text-align: center;">
          <div style="background: white; width: 80px; height: 80px; border-radius: 50%; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 15px rgba(0,0,0,0.2);">
            <div style="font-size: 28px; font-weight: bold; background: linear-gradient(135deg, #2ecc71 0%, #27ae60 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;">🎉</div>
          </div>
          <h1 style="color: white; margin: 0; font-size: 28px; font-weight: 300;">Welcome to StyleFit AI!</h1>
          <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0; font-size: 16px;">Your Journey to Perfect Fit Starts Here</p>
        </div>
        
        <!-- Main Content -->
        <div style="background: white; padding: 40px 30px;">
          <h2 style="color: #333; margin: 0 0 20px; font-size: 24px; text-align: center;">Hello <span style="color: #2ecc71;">${data.name}</span>! 👋</h2>
          <p style="color: #555; font-size: 16px; line-height: 1.6; text-align: center;">Thank you for joining our community! Get ready to find your perfect fit with <strong style="color: #667eea;">AI-powered size recommendations</strong>.</p>
          
          <!-- Features Box -->
          <div style="background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%); padding: 25px; border-radius: 12px; margin: 25px 0; border-left: 4px solid #2ecc71;">
            <h3 style="color: #333; margin: 0 0 15px; font-size: 18px;">🚀 What You Can Do:</h3>
            <ul style="color: #555; line-height: 1.8; margin: 0; padding-left: 20px;">
              <li>📸 Upload photos for AI body analysis</li>
              <li>👕 Get personalized size recommendations</li>
              <li>🛍️ Browse our curated clothing collection</li>
              <li>🎁 Purchase gift vouchers for friends</li>
              <li>📱 Access your account across all devices</li>
            </ul>
          </div>
          
          <p style="color: #555; font-size: 16px; line-height: 1.6; text-align: center;">Ready to start? Try our AI size guide and discover your perfect fit! 🎯</p>
          
          <!-- CTA Button -->
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.CLIENT_URL || 'http://localhost:3000'}/ai" 
               style="background: linear-gradient(135deg, #2ecc71 0%, #27ae60 100%); color: white; padding: 15px 30px; text-decoration: none; border-radius: 25px; display: inline-block; font-weight: bold; font-size: 16px; box-shadow: 0 4px 15px rgba(46, 204, 113, 0.4); transition: all 0.3s ease;">
              🤖 Try AI Size Guide
            </a>
          </div>
          
          <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
            <p style="color: #888; font-size: 14px; margin: 0;">Welcome aboard!</p>
            <p style="color: #2ecc71; font-weight: bold; margin: 5px 0 0; font-size: 16px;">The StyleFit AI Team 💚</p>
          </div>
        </div>
        
        <!-- Footer -->
        <div style="background: #f8f9fa; padding: 20px; text-align: center;">
          <p style="color: #888; font-size: 12px; margin: 0;">© 2025 StyleFit AI. Making fashion fit perfectly with AI technology.</p>
        </div>
      </div>
    `,
    getText: (data) => `
      Welcome to StyleFit AI, ${data.name}!
      
      Thank you for joining our community. Get ready to find your perfect fit with AI-powered size recommendations.
      
      Start by uploading a photo and let our AI analyze your measurements for personalized clothing recommendations.
      
      Visit: ${process.env.CLIENT_URL || 'http://localhost:3000'}/ai-size-guide
    `
  },

  passwordReset: {
    subject: 'Reset Your StyleFit AI Password',
    getHtml: (data) => `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #333;">Password Reset Request</h1>
        <p>You requested a password reset for your StyleFit AI account.</p>
        <p>Click the button below to reset your password. This link will expire in 1 hour.</p>
        <a href="${data.resetUrl}" 
           style="background-color: #dc3545; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
          Reset Password
        </a>
        <p>If you didn't request this reset, please ignore this email.</p>
      </div>
    `,
    getText: (data) => `
      Password Reset Request
      
      You requested a password reset for your StyleFit AI account.
      
      Click this link to reset your password (expires in 1 hour):
      ${data.resetUrl}
      
      If you didn't request this reset, please ignore this email.
    `
  },

  analysisComplete: {
    subject: 'Your AI Size Analysis is Ready!',
    getHtml: (data) => `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #333;">Your Size Analysis is Complete!</h1>
        <p>Great news! We've finished analyzing your photo and have your personalized size recommendations ready.</p>
        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px; margin: 20px 0;">
          <h3>Product: ${data.productName}</h3>
          <p><strong>Recommended Size:</strong> ${data.recommendedSize}</p>
          <p><strong>Confidence:</strong> ${data.confidence}%</p>
        </div>
        <a href="${data.analysisUrl}" 
           style="background-color: #28a745; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
          View Full Results
        </a>
      </div>
    `,
    getText: (data) => `
      Your Size Analysis is Complete!
      
      Great news! We've finished analyzing your photo and have your personalized size recommendations ready.
      
      Product: ${data.productName}
      Recommended Size: ${data.recommendedSize}
      Confidence: ${data.confidence}%
      
      View full results: ${data.analysisUrl}
    `
  },

  contactFormNotification: {
    subject: 'New Contact Form Submission - StyleFit AI',
    getHtml: (data) => `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>StyleFit AI - New Contact Message</title>
      </head>
      <body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;">
        <div style="max-width: 600px; margin: 0 auto; background: white; box-shadow: 0 4px 20px rgba(0,0,0,0.1);">
          
          <!-- Header -->
          <div style="background: linear-gradient(135deg, #000000 0%, #333333 100%); padding: 40px 30px; text-align: center;">
            <div style="background: white; width: 60px; height: 60px; border-radius: 12px; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 15px rgba(0,0,0,0.2);">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M15 17H20L18.5951 15.5951C18.2141 15.2141 18 14.6973 18 14.1585V11C18 8.38757 16.3304 6.16509 14 5.34142V5C14 3.89543 13.1046 3 12 3C10.8954 3 10 3.89543 10 5V5.34142C7.66962 6.16509 6 8.38757 6 11V14.1585C6 14.6973 5.78595 15.2141 5.40493 15.5951L4 17H9M15 17V18C15 19.6569 13.6569 21 12 21C10.3431 21 9 19.6569 9 18V17M15 17H9" stroke="#000000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>
            <h1 style="color: white; margin: 0; font-size: 24px; font-weight: 600; letter-spacing: -0.5px;">Admin Panel</h1>
            <p style="color: rgba(255,255,255,0.8); margin: 8px 0 0; font-size: 14px;">New Contact Message Alert</p>
          </div>
          
          <!-- Main Content -->
          <div style="padding: 40px 30px;">
            <div style="text-align: center; margin-bottom: 32px;">
              <h2 style="color: #000; margin: 0 0 12px; font-size: 28px; font-weight: 700; letter-spacing: -0.5px;">New Contact Message</h2>
              <p style="color: #666; font-size: 16px; margin: 0;">A new customer has submitted a contact form</p>
            </div>
            
            <!-- Customer Information -->
            <div style="background: #f8f9fa; border: 1px solid #e9ecef; border-radius: 12px; padding: 24px; margin: 24px 0;">
              <div style="display: flex; align-items: center; margin-bottom: 20px;">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="margin-right: 10px;">
                  <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21M16 7C16 9.20914 14.2091 11 12 11C9.79086 11 8 9.20914 8 7C8 4.79086 9.79086 3 12 3C14.2091 3 16 4.79086 16 7Z" stroke="#000000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                <h3 style="color: #000; margin: 0; font-size: 18px; font-weight: 600;">Customer Information</h3>
              </div>
              
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                <div style="background: white; border-radius: 8px; padding: 16px; border: 1px solid #e9ecef;">
                  <div style="display: flex; align-items: center; margin-bottom: 8px;">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="margin-right: 8px;">
                      <path d="M16 7C16 9.20914 14.2091 11 12 11C9.79086 11 8 9.20914 8 7C8 4.79086 9.79086 3 12 3C14.2091 3 16 4.79086 16 7Z" stroke="#666666" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                    <span style="color: #666; font-size: 13px; font-weight: 500;">Name</span>
                  </div>
                  <p style="color: #000; margin: 0; font-size: 15px; font-weight: 600;">${data.name}</p>
                </div>
                
                <div style="background: white; border-radius: 8px; padding: 16px; border: 1px solid #e9ecef;">
                  <div style="display: flex; align-items: center; margin-bottom: 8px;">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="margin-right: 8px;">
                      <path d="M3 8L10.89 13.26C11.2187 13.4793 11.6049 13.5963 12 13.5963C12.3951 13.5963 12.7813 13.4793 13.11 13.26L21 8M5 19H19C20.1046 19 21 18.1046 21 17V7C21 5.89543 20.1046 5 19 5H5C3.89543 5 3 5.89543 3 7V17C3 18.1046 3.89543 19 5 19Z" stroke="#666666" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                    <span style="color: #666; font-size: 13px; font-weight: 500;">Email</span>
                  </div>
                  <p style="color: #000; margin: 0; font-size: 15px; font-weight: 600;">${data.email}</p>
                </div>
              </div>
            </div>
            
            <!-- Message Content -->
            <div style="background: #f8f9fa; border: 1px solid #e9ecef; border-radius: 12px; padding: 24px; margin: 24px 0;">
              <div style="display: flex; align-items: center; margin-bottom: 20px;">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="margin-right: 10px;">
                  <path d="M8 12H16M8 16H13M6 20H18C19.1046 20 20 19.1046 20 18V6C20 4.89543 19.1046 4 18 4H6C4.89543 4 4 4.89543 4 6V18C4 19.1046 4.89543 20 6 20Z" stroke="#000000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                <h3 style="color: #000; margin: 0; font-size: 18px; font-weight: 600;">Message Content</h3>
              </div>
              
              <div style="background: white; border-radius: 8px; padding: 20px; margin-bottom: 16px; border: 1px solid #e9ecef;">
                <div style="display: flex; align-items: center; margin-bottom: 8px;">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="margin-right: 8px;">
                    <path d="M7 8H17M7 12H17M7 16H12" stroke="#666666" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                  <span style="color: #666; font-size: 13px; font-weight: 500;">Subject</span>
                </div>
                <p style="color: #000; margin: 0; font-size: 16px; font-weight: 600;">${data.subject}</p>
              </div>
              
              <div style="background: white; border-radius: 8px; padding: 20px; border: 1px solid #e9ecef;">
                <div style="display: flex; align-items: center; margin-bottom: 12px;">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="margin-right: 8px;">
                    <path d="M8 10H16M8 14H11" stroke="#666666" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                  <span style="color: #666; font-size: 13px; font-weight: 500;">Message</span>
                </div>
                <p style="color: #000; margin: 0; font-size: 15px; line-height: 1.6; white-space: pre-wrap;">${data.message}</p>
              </div>
            </div>
            
            <!-- Action Button -->
            <div style="text-align: center; margin: 32px 0;">
              <a href="mailto:${data.email}?subject=Re: ${data.subject}" 
                 style="display: inline-flex; align-items: center; background: #000; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 15px;">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="margin-right: 8px;">
                  <path d="M3 8L10.89 13.26C11.2187 13.4793 11.6049 13.5963 12 13.5963C12.3951 13.5963 12.7813 13.4793 13.11 13.26L21 8M5 19H19C20.1046 19 21 18.1046 21 17V7C21 5.89543 20.1046 5 19 5H5C3.89543 5 3 5.89543 3 7V17C3 18.1046 3.89543 19 5 19Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                Reply to Customer
              </a>
            </div>
          </div>
          
          <!-- Footer -->
          <div style="background: #f8f9fa; border-top: 1px solid #e9ecef; padding: 24px 30px; text-align: center;">
            <div style="display: flex; align-items: center; justify-content: center; margin-bottom: 8px;">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="margin-right: 6px;">
                <path d="M12 8V12L14.5 14.5M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="#666666" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              <span style="color: #666; font-size: 13px;">Received: ${new Date().toLocaleString()}</span>
            </div>
            <p style="color: #000; font-weight: 600; margin: 0; font-size: 15px;">StyleFit AI Admin System</p>
          </div>
        </div>
      </body>
      </html>
    `,
    getText: (data) => `
      New Contact Form Submission
      
      Name: ${data.name}
      Email: ${data.email}
      Subject: ${data.subject}
      
      Message:
      ${data.message}
      
      Submitted at: ${new Date().toLocaleString()}
    `
  },

  autoReply: {
    subject: 'Thank you for contacting StyleFit AI!',
    getHtml: (data) => `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="margin: 0; padding: 20px; background-color: #f5f5f5; font-family: Arial, sans-serif;">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
          
          <!-- Header -->
          <tr>
            <td style="background: #000000; padding: 40px 30px; text-align: center;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="text-align: center;">
                    <div style="background: white; width: 60px; height: 60px; border-radius: 8px; margin: 0 auto 20px; display: inline-block; line-height: 60px; text-align: center;">
                      <span style="font-size: 24px; color: #000; font-weight: bold;">✓</span>
                    </div>
                    <h1 style="color: white; margin: 0; font-size: 24px; font-weight: bold;">StyleFit AI</h1>
                    <p style="color: #ccc; margin: 8px 0 0; font-size: 14px;">Intelligent Fashion Technology</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          
          <!-- Main Content -->
          <tr>
            <td style="padding: 40px 30px;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="text-align: center; padding-bottom: 30px;">
                    <h2 style="color: #000; margin: 0 0 12px; font-size: 28px; font-weight: bold;">Message Received</h2>
                    <p style="color: #666; font-size: 16px; margin: 0;">Thank you for reaching out, <strong style="color: #000;">${data.name}</strong></p>
                  </td>
                </tr>
                
                <!-- Response Time Info -->
                <tr>
                  <td style="background: #f8f9fa; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0;">
                    <p style="margin: 0; color: #000; font-size: 16px; font-weight: bold;">⏰ Response Time</p>
                    <p style="margin: 5px 0 0; color: #666; font-size: 14px;">We'll get back to you within <strong>24 hours</strong></p>
                  </td>
                </tr>
                
                <!-- Message Details -->
                <tr>
                  <td style="padding: 20px 0;">
                    <h3 style="color: #000; margin: 0 0 20px; font-size: 18px; font-weight: bold;"> Your Message Details</h3>
                    
                    <!-- Subject -->
                    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 15px;">
                      <tr>
                        <td style="background: #f8f9fa; padding: 15px; border-radius: 6px; border-left: 4px solid #000;">
                          <p style="margin: 0 0 5px; color: #666; font-size: 12px; font-weight: bold;">SUBJECT</p>
                          <p style="margin: 0; color: #000; font-size: 16px; font-weight: 600;">${data.subject}</p>
                        </td>
                      </tr>
                    </table>
                    
                    <!-- Message -->
                    <table width="100%" cellpadding="0" cellspacing="0">
                      <tr>
                        <td style="background: #f8f9fa; padding: 15px; border-radius: 6px; border-left: 4px solid #000;">
                          <p style="margin: 0 0 5px; color: #666; font-size: 12px; font-weight: bold;">MESSAGE</p>
                          <p style="margin: 0; color: #000; font-size: 15px; line-height: 1.5; white-space: pre-wrap;">${data.message}</p>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
                
                <!-- CTA Section -->
                <tr>
                  <td style="text-align: center; padding: 30px 0;">
                    <p style="color: #666; font-size: 15px; margin: 0 0 20px;">Meanwhile, explore our AI-powered size recommendations</p>
                    <table cellpadding="0" cellspacing="0" style="margin: 0 auto;">
                      <tr>
                        <td style="background: #000; border-radius: 6px; padding: 14px 28px;">
                          <a href="${process.env.CLIENT_URL || 'http://localhost:3000'}/ai" 
                             style="color: white; text-decoration: none; font-weight: bold; font-size: 15px;">
                             Try AI Size Guide
                          </a>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="background: #f8f9fa; padding: 20px 30px; text-align: center; border-top: 1px solid #e9ecef;">
              <p style="color: #666; font-size: 12px; margin: 0 0 5px;">Best regards,</p>
              <p style="color: #000; font-weight: bold; margin: 0; font-size: 14px;">The StyleFit AI Team</p>
              <p style="color: #999; font-size: 11px; margin: 10px 0 0;">© 2025 StyleFit AI. Professional AI-powered fashion technology.</p>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `,
    getText: (data) => `
      Thank you for reaching out!
      
      Hi ${data.name},
      
      Thank you for contacting StyleFit AI! We've received your message and will get back to you within 24 hours.
      
      Your Message:
      Subject: ${data.subject}
      Message: ${data.message}
      
      In the meantime, feel free to explore our AI-powered size recommendations at:
      ${process.env.CLIENT_URL || 'http://localhost:3000'}/ai
      
      Best regards,
      The StyleFit AI Team
    `
  }
};

module.exports = {
  createTransporter,
  emailTemplates,
  emailConfig
};
