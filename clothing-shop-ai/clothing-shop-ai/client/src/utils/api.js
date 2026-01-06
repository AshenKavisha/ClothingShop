import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 30000, // 30 seconds for AI processing
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('stylefit_auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('stylefit_auth_token');
      localStorage.removeItem('stylefit_user_profile');
      // Only redirect if not already on login page
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth API calls
export const authAPI = {
  register: async (userData) => {
    try {
      const response = await api.post('/auth/register', userData);
      if (response.data.success && response.data.data.token) {
        localStorage.setItem('stylefit_auth_token', response.data.data.token);
        localStorage.setItem('stylefit_user_profile', JSON.stringify(response.data.data.user));
      }
      return response.data;
    } catch (error) {
      throw handleAPIError(error);
    }
  },

  login: async (credentials) => {
    try {
      const response = await api.post('/auth/login', credentials);
      if (response.data.success && response.data.data.token) {
        localStorage.setItem('stylefit_auth_token', response.data.data.token);
        localStorage.setItem('stylefit_user_profile', JSON.stringify(response.data.data.user));
      }
      return response.data;
    } catch (error) {
      throw handleAPIError(error);
    }
  },

  logout: async () => {
    try {
      await api.post('/auth/logout');
      localStorage.removeItem('stylefit_auth_token');
      localStorage.removeItem('stylefit_user_profile');
      return { success: true };
    } catch (error) {
      // Clear local storage even if API call fails
      localStorage.removeItem('stylefit_auth_token');
      localStorage.removeItem('stylefit_user_profile');
      return { success: true };
    }
  },

  getProfile: async () => {
    try {
      const response = await api.get('/auth/profile');
      return response.data;
    } catch (error) {
      throw handleAPIError(error);
    }
  },

  updateProfile: async (userData) => {
    try {
      const response = await api.put('/auth/profile', userData);
      if (response.data.success) {
        localStorage.setItem('stylefit_user_profile', JSON.stringify(response.data.data));
      }
      return response.data;
    } catch (error) {
      throw handleAPIError(error);
    }
  },

  changePassword: async (passwordData) => {
    try {
      const response = await api.put('/auth/change-password', passwordData);
      return response.data;
    } catch (error) {
      throw handleAPIError(error);
    }
  },

  verifyToken: async () => {
    try {
      const response = await api.get('/auth/verify');
      return response.data;
    } catch (error) {
      throw handleAPIError(error);
    }
  }
};

// Products API calls
export const productsAPI = {
  getAll: async (params = {}) => {
    try {
      const response = await api.get('/products', { params });
      return response.data;
    } catch (error) {
      throw handleAPIError(error);
    }
  },

  getById: async (id) => {
    try {
      const response = await api.get(`/products/${id}`);
      return response.data;
    } catch (error) {
      throw handleAPIError(error);
    }
  },

  getByCategory: async (category, params = {}) => {
    try {
      const response = await api.get(`/products/category/${category}`, { params });
      return response.data;
    } catch (error) {
      throw handleAPIError(error);
    }
  },

  search: async (query, params = {}) => {
    try {
      const response = await api.get('/products/search', { 
        params: { q: query, ...params } 
      });
      return response.data;
    } catch (error) {
      throw handleAPIError(error);
    }
  },

  getFeatured: async (limit = 8) => {
    try {
      const response = await api.get('/products/featured/list', { 
        params: { limit } 
      });
      return response.data;
    } catch (error) {
      throw handleAPIError(error);
    }
  },

  getCategories: async () => {
    try {
      const response = await api.get('/products/categories/list');
      return response.data;
    } catch (error) {
      throw handleAPIError(error);
    }
  }
};

// AI API calls
export const aiAPI = {
  analyzeSizeFromPhoto: async (file, productId) => {
    try {
      const formData = new FormData();
      formData.append('photo', file);
      formData.append('productId', productId);
      
      const response = await api.post('/ai/analyze-size', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 60000, // 60 seconds for AI processing
      });
      return response.data;
    } catch (error) {
      throw handleAPIError(error);
    }
  },

  getAnalysisResult: async (analysisId) => {
    try {
      const response = await api.get(`/ai/analysis/${analysisId}`);
      return response.data;
    } catch (error) {
      throw handleAPIError(error);
    }
  },

  submitFeedback: async (analysisId, feedback) => {
    try {
      const response = await api.post(`/ai/analysis/${analysisId}/feedback`, feedback);
      return response.data;
    } catch (error) {
      throw handleAPIError(error);
    }
  },

  recommendSize: async (data) => {
    try {
      const response = await api.post('/ai/recommend-size', data);
      return response.data;
    } catch (error) {
      throw handleAPIError(error);
    }
  },

  getStats: async () => {
    try {
      const response = await api.get('/ai/stats');
      return response.data;
    } catch (error) {
      throw handleAPIError(error);
    }
  },

  getHistory: async (params = {}) => {
    try {
      const response = await api.get('/ai/history', { params });
      return response.data;
    } catch (error) {
      throw handleAPIError(error);
    }
  }
};

// Contact API calls
export const contactAPI = {
  sendMessage: async (contactData) => {
    try {
      const response = await api.post('/contact/send', contactData);
      return response.data;
    } catch (error) {
      throw handleAPIError(error);
    }
  },

  getStatus: async (contactId) => {
    try {
      const response = await api.get(`/contact/status/${contactId}`);
      return response.data;
    } catch (error) {
      throw handleAPIError(error);
    }
  }
};

// Health check
export const healthAPI = {
  check: async () => {
    try {
      const response = await api.get('/health');
      return response.data;
    } catch (error) {
      throw handleAPIError(error);
    }
  }
};

// Helper functions
export const uploadImage = async (file) => {
  const formData = new FormData();
  formData.append('image', file);
  
  try {
    const response = await api.post('/upload/image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    throw handleAPIError(error);
  }
};

// Error handler utility
export const handleAPIError = (error) => {
  if (error.response) {
    // Server responded with error status
    const errorData = error.response.data;
    return {
      message: errorData.message || 'Something went wrong',
      status: error.response.status,
      error: errorData.error || 'UNKNOWN_ERROR',
      details: errorData.details || null,
    };
  } else if (error.request) {
    // Request was made but no response received
    return {
      message: 'Network error. Please check your connection and try again.',
      status: 0,
      error: 'NETWORK_ERROR'
    };
  } else {
    // Something else happened
    return {
      message: error.message || 'An unexpected error occurred',
      status: -1,
      error: 'UNEXPECTED_ERROR'
    };
  }
};

// Gift Vouchers API calls
export const giftVouchersAPI = {
  purchase: async (voucherData) => {
    try {
      const response = await api.post('/gift-vouchers/purchase', voucherData);
      return response.data;
    } catch (error) {
      throw handleAPIError(error);
    }
  },

  getByCode: async (code) => {
    try {
      const response = await api.get(`/gift-vouchers/code/${code}`);
      return response.data;
    } catch (error) {
      throw handleAPIError(error);
    }
  },

  redeem: async (code, amount, orderId = null, description = '') => {
    try {
      const response = await api.post('/gift-vouchers/redeem', {
        code,
        amount,
        orderId,
        description
      });
      return response.data;
    } catch (error) {
      throw handleAPIError(error);
    }
  },

  getMyVouchers: async () => {
    try {
      const response = await api.get('/gift-vouchers/my-vouchers');
      return response.data;
    } catch (error) {
      throw handleAPIError(error);
    }
  },

  getSentVouchers: async () => {
    try {
      const response = await api.get('/gift-vouchers/sent-vouchers');
      return response.data;
    } catch (error) {
      throw handleAPIError(error);
    }
  },

  cancel: async (voucherId) => {
    try {
      const response = await api.patch(`/gift-vouchers/${voucherId}/cancel`);
      return response.data;
    } catch (error) {
      throw handleAPIError(error);
    }
  },

  getStats: async () => {
    try {
      const response = await api.get('/gift-vouchers/stats');
      return response.data;
    } catch (error) {
      throw handleAPIError(error);
    }
  }
};

// Check if user is authenticated
export const isAuthenticated = () => {
  const token = localStorage.getItem('stylefit_auth_token');
  return !!token;
};

// Get current user from localStorage
export const getCurrentUser = () => {
  const userProfile = localStorage.getItem('stylefit_user_profile');
  return userProfile ? JSON.parse(userProfile) : null;
};

export default api;