// server/test-db.js
require('dotenv').config();
const connectDB = require('./config/db');

async function testConnection() {
  console.log('Testing MongoDB connection...');
  
  try {
    await connectDB();
    console.log('✅ MongoDB connection test successful!');
    process.exit(0);
  } catch (error) {
    console.error('❌ MongoDB connection test failed:', error.message);
    process.exit(1);
  }
}

testConnection();