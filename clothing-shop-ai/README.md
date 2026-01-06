# 🛍️ StyleFit AI - AI-Powered Clothing Shop

An intelligent e-commerce platform that uses AI to provide personalized size recommendations based on user photos. Built with React, Node.js, Express, MongoDB, and Google's Gemini AI.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D16.0.0-brightgreen)
![React](https://img.shields.io/badge/react-19.1.1-blue)

## ✨ Features

### 🤖 AI-Powered Size Recommendations
- Upload your photo and get personalized size recommendations
- Powered by Google's Gemini AI for accurate body measurement analysis
- Smart size calculator that matches measurements to product sizes

### 🛒 E-Commerce Functionality
- Browse products by categories (T-Shirts, Jeans, Dresses, Shoes, Accessories)
- Detailed product pages with specifications
- Shopping cart and checkout system
- User authentication and profile management

### 👤 User Management
- Secure registration and login with JWT authentication
- Password encryption with bcrypt
- User profile with order history
- Analysis history tracking

### 🎁 Gift Vouchers
- Purchase and redeem gift vouchers
- Email delivery system for gift cards

### 📧 Contact & Support
- Contact form with email notifications
- Automated email responses using Nodemailer

### 🔒 Security Features
- Helmet.js for HTTP headers security
- Rate limiting to prevent abuse
- Input validation with Joi
- JWT-based authentication
- Secure file upload handling

## 🏗️ Tech Stack

### Frontend
- **React** 19.1.1 - UI library
- **React Router DOM** - Client-side routing
- **Axios** - HTTP client
- **Tailwind CSS** - Utility-first CSS framework
- **React Testing Library** - Testing utilities

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB & Mongoose** - Database
- **JWT** - Authentication
- **Bcrypt** - Password hashing
- **Multer** - File upload handling
- **Sharp** - Image processing
- **Google Generative AI (Gemini)** - AI size recommendations
- **Nodemailer** - Email service
- **Helmet** - Security middleware
- **Express Rate Limit** - Rate limiting
- **Joi** - Input validation

## 📁 Project Structure

```
clothing-shop-ai/
├── client/                 # React frontend
│   ├── public/            # Static files
│   └── src/
│       ├── components/    # Reusable components
│       │   ├── ai/       # AI-related components
│       │   ├── layout/   # Layout components
│       │   ├── product/  # Product components
│       │   └── ui/       # UI components
│       ├── pages/        # Page components
│       ├── styles/       # CSS styles
│       └── utils/        # Utility functions
│
└── server/                # Node.js backend
    ├── config/           # Configuration files
    ├── data/             # Static data
    ├── middleware/       # Express middleware
    ├── models/           # MongoDB models
    ├── routes/           # API routes
    ├── services/         # Business logic
    ├── uploads/          # File uploads
    └── utils/            # Utility functions
```

## 🚀 Getting Started

### Prerequisites
- Node.js >= 16.0.0
- MongoDB (local or Atlas)
- Google Gemini API key
- Email service credentials (for contact form)

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/clothing-shop-ai.git
cd clothing-shop-ai
```

2. **Install dependencies**

For the server:
```bash
cd server
npm install
```

For the client:
```bash
cd client
npm install
```

3. **Environment Setup**

Create `.env` file in the `server` directory:
```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/clothing-shop-ai
# Or use MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/clothing-shop-ai

# JWT Secret
JWT_SECRET=your_super_secret_jwt_key_here_change_this_in_production

# Google Gemini AI
GEMINI_API_KEY=your_gemini_api_key_here

# Email Configuration (for contact form)
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_email_app_password
EMAIL_FROM=noreply@stylefit.com
EMAIL_CONTACT=support@stylefit.com

# Frontend URL (for CORS)
CLIENT_URL=http://localhost:3000

# File Upload
MAX_FILE_SIZE=5242880
ALLOWED_FILE_TYPES=image/jpeg,image/png,image/jpg
```

Create `.env` file in the `client` directory:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

4. **Start the application**

Start the server:
```bash
cd server
npm start
# or for development with auto-reload:
npm run dev
```

Start the client:
```bash
cd client
npm start
```

The application will open at `http://localhost:3000`

## 📖 API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user profile

### Product Endpoints
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get single product
- `GET /api/products/category/:category` - Get products by category

### AI Endpoints
- `POST /api/ai/analyze` - Upload photo and get size recommendation
- `GET /api/ai/analyses` - Get user's analysis history
- `GET /api/ai/analysis/:id` - Get specific analysis

### Contact Endpoints
- `POST /api/contact` - Submit contact form

### Gift Voucher Endpoints
- `POST /api/gift-vouchers` - Purchase gift voucher
- `POST /api/gift-vouchers/redeem` - Redeem gift voucher
- `GET /api/gift-vouchers/user` - Get user's vouchers

## 🤖 How AI Size Recommendation Works

1. **Photo Upload**: User uploads a full-body photo
2. **Image Processing**: Sharp library optimizes and processes the image
3. **AI Analysis**: Google's Gemini AI analyzes the photo to estimate body measurements
4. **Size Calculation**: Custom algorithm matches measurements to product sizes
5. **Recommendation**: User receives size recommendation with confidence score and detailed explanation

## 🧪 Testing

Run tests for the client:
```bash
cd client
npm test
```

## 📦 Building for Production

Build the client:
```bash
cd client
npm run build
```

The optimized production build will be in the `client/build` directory.

## 🔐 Security Considerations

- All passwords are hashed using bcrypt
- JWT tokens expire after a set period
- Rate limiting prevents API abuse
- Input validation on all endpoints
- Secure HTTP headers with Helmet
- File upload restrictions (size and type)
- CORS configured for specific origins

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👨‍💻 Author

**University Project**

## 🙏 Acknowledgments

- Google Gemini AI for size recommendation capabilities
- React team for the amazing framework
- All open-source contributors whose packages made this possible

## 📞 Support

For support, email support@stylefit.com or open an issue in the GitHub repository.

## 🗺️ Roadmap

- [ ] Add payment gateway integration
- [ ] Implement product reviews and ratings
- [ ] Add wishlist functionality
- [ ] Create mobile app version
- [ ] Add social media authentication
- [ ] Implement advanced filtering and search
- [ ] Add multi-language support
- [ ] Create admin dashboard

---

**Made with ❤️ for smarter online shopping**
