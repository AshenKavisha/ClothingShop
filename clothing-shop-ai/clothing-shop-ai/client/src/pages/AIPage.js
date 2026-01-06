import { useState, useEffect } from 'react';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import PhotoUpload from '../components/ai/PhotoUpload';
import ProgressBar from '../components/ai/ProgressBar';
import SizeRecommendation from '../components/ai/SizeRecommendation';
import { productsAPI, aiAPI } from '../utils/api';

function AIPage() {
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [uploadedPhoto, setUploadedPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [recommendation, setRecommendation] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [analysisId, setAnalysisId] = useState(null);

  // Load products on mount
  useEffect(() => {
    loadProducts();
  }, [selectedCategory]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      let response;
      
      if (selectedCategory === 'all') {
        response = await productsAPI.getAll({ limit: 20 });
      } else {
        response = await productsAPI.getByCategory(selectedCategory, { limit: 20 });
      }
      
      if (response.success) {
        setProducts(response.data.products || []);
      }
    } catch (err) {
      console.error('Error loading products:', err);
      setError('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  // Get unique categories for filter
  const categories = ['all', 'tops', 'bottoms', 'dresses', 'shoes', 'outerwear'];

  // Filter products based on selected category
  const getFilteredProducts = () => {
    if (selectedCategory === 'all') return products;
    
    // Map frontend categories to backend categories
    const categoryMap = {
      'tops': ['t-shirt', 'shirt', 'polo', 'hoodie'],
      'bottoms': ['jeans', 'pants', 'shorts'],
      'dresses': ['dress'],
      'shoes': ['shoes'],
      'outerwear': ['jacket']
    };
    
    const backendCategories = categoryMap[selectedCategory] || [selectedCategory];
    return products.filter(product => backendCategories.includes(product.category));
  };

  const handleProductSelect = (product) => {
    setSelectedProduct(product);
    // Reset states when changing product
    setUploadedPhoto(null);
    setPhotoPreview(null);
    setRecommendation(null);
    setError(null);
  };

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    // Reset selected product when changing category
    setSelectedProduct(null);
    setUploadedPhoto(null);
    setPhotoPreview(null);
    setRecommendation(null);
    setError(null);
  };

  const handlePhotoSelect = (file, preview) => {
    setUploadedPhoto(file);
    setPhotoPreview(preview);
    setRecommendation(null);
    setError(null);
  };

  const handleAnalyze = async () => {
    if (!selectedProduct || !uploadedPhoto) return;
    
    try {
      setIsAnalyzing(true);
      setRecommendation(null);
      setError(null);

      // Start AI analysis
      const response = await aiAPI.analyzeSizeFromPhoto(uploadedPhoto, selectedProduct._id);
      
      if (response.success) {
        setAnalysisId(response.data.analysisId);
        
        // Poll for results
        pollForResults(response.data.analysisId);
      } else {
        throw new Error(response.message || 'Analysis failed');
      }
    } catch (err) {
      console.error('Analysis error:', err);
      setError(err.message || 'Analysis failed. Please try again.');
      setIsAnalyzing(false);
    }
  };

  const pollForResults = async (id) => {
    const maxAttempts = 30; // 30 attempts = ~1 minute
    let attempts = 0;
    
    const poll = async () => {
      try {
        attempts++;
        const response = await aiAPI.getAnalysisResult(id);
        
        if (response.success && response.data.status === 'completed') {
          setRecommendation(response.data.sizeRecommendation);
          setIsAnalyzing(false);
          return;
        }
        
        if (response.data.status === 'failed') {
          throw new Error('AI analysis failed');
        }
        
        // Continue polling if still processing
        if (attempts < maxAttempts && response.data.status === 'processing') {
          setTimeout(poll, 2000); // Poll every 2 seconds
        } else if (attempts >= maxAttempts) {
          throw new Error('Analysis timed out');
        }
      } catch (err) {
        console.error('Polling error:', err);
        setError('Analysis failed. Please try again.');
        setIsAnalyzing(false);
      }
    };
    
    // Start polling after 2 seconds
    setTimeout(poll, 2000);
  };

  const handleAnalysisComplete = () => {
    // This is called by ProgressBar component
    // The actual completion is handled by polling
  };

  const handleTryAgain = () => {
    setUploadedPhoto(null);
    setPhotoPreview(null);
    setRecommendation(null);
    setIsAnalyzing(false);
    setError(null);
    setAnalysisId(null);
  };

  const handleSubmitFeedback = async (feedback) => {
    if (analysisId) {
      try {
        await aiAPI.submitFeedback(analysisId, feedback);
        console.log('Feedback submitted successfully');
      } catch (err) {
        console.error('Failed to submit feedback:', err);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      
      <main className="flex-1 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Page Header */}
          <div className="text-center mb-16">
            <div className="inline-flex items-center bg-white bg-opacity-80 backdrop-blur-sm border border-gray-300 px-6 py-3 rounded-full text-gray-700 text-sm font-medium mb-6 shadow-sm">
              <div className="w-2 h-2 bg-black rounded-full mr-3 animate-pulse"></div>
              AI-Powered Size Analysis
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-black mb-6 leading-tight">
              Find Your{' '}
              <span className="text-gray-600">
                Perfect Size
              </span>
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Get your perfect size in 3 simple steps: Select a product, upload your photo, 
              and get instant AI-powered recommendations with 95% accuracy.
            </p>
          </div>

          {/* Error Display */}
          {error && (
            <div className="mb-8 max-w-2xl mx-auto">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm text-red-700">{error}</p>
                  </div>
                  <div className="ml-auto pl-3">
                    <button
                      onClick={() => setError(null)}
                      className="inline-flex text-red-400 hover:text-red-600"
                    >
                      <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Modern Steps Indicator */}
          <div className="flex justify-center mb-16">
            <div className="flex items-center space-x-8 bg-white bg-opacity-90 backdrop-blur-md border border-gray-300 rounded-2xl p-6 shadow-lg">
              <div className={`flex flex-col items-center transition-all duration-300 ${selectedProduct ? 'text-black scale-105' : 'text-gray-400'}`}>
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-sm font-bold mb-2 transition-all duration-300 ${
                  selectedProduct ? 'bg-gray-200 text-black shadow-lg' : 'bg-gray-100 text-gray-400'
                }`}>
                  01
                </div>
                <span className="text-sm font-semibold">Select Product</span>
              </div>
              <div className={`w-16 h-1 rounded-full transition-all duration-500 ${selectedProduct ? 'bg-gray-400' : 'bg-gray-200'}`}></div>
              <div className={`flex flex-col items-center transition-all duration-300 ${uploadedPhoto ? 'text-black scale-105' : 'text-gray-400'}`}>
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-sm font-bold mb-2 transition-all duration-300 ${
                  uploadedPhoto ? 'bg-gray-200 text-black shadow-lg' : 'bg-gray-100 text-gray-400'
                }`}>
                  02
                </div>
                <span className="text-sm font-semibold">Upload Photo</span>
              </div>
              <div className={`w-16 h-1 rounded-full transition-all duration-500 ${uploadedPhoto ? 'bg-gray-400' : 'bg-gray-200'}`}></div>
              <div className={`flex flex-col items-center transition-all duration-300 ${recommendation ? 'text-black scale-105' : 'text-gray-400'}`}>
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-sm font-bold mb-2 transition-all duration-300 ${
                  recommendation ? 'bg-gray-200 text-black shadow-lg' : 'bg-gray-100 text-gray-400'
                }`}>
                  03
                </div>
                <span className="text-sm font-semibold">Get Result</span>
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-12">
            {/* Left Column - Product Selection & Photo Upload */}
            <div className="space-y-8">
              {/* Step 1: Product Selection */}
              <div className="bg-white bg-opacity-90 backdrop-blur-md border border-gray-300 rounded-3xl p-8 shadow-xl">
                <div className="flex items-center mb-6">
                  <div className="w-10 h-10 bg-gray-200 rounded-2xl flex items-center justify-center mr-4">
                    <span className="text-black font-bold text-sm">01</span>
                  </div>
                  <h2 className="text-2xl font-bold text-black">
                    Choose Your Product
                  </h2>
                </div>
                
                {/* Category Filter */}
                <div className="mb-6">
                  <div className="flex flex-wrap gap-2">
                    {categories.map((category) => (
                      <button
                        key={category}
                        onClick={() => handleCategoryChange(category)}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                          selectedCategory === category
                            ? 'bg-black text-white shadow-lg'
                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                        }`}
                      >
                        {category === 'all' ? 'All Products' : category.charAt(0).toUpperCase() + category.slice(1)}
                      </button>
                    ))}
                  </div>
                  <div className="mt-3 text-sm text-gray-600">
                    {loading ? (
                      <span>Loading products...</span>
                    ) : (
                      <span>
                        Showing {getFilteredProducts().length} product{getFilteredProducts().length !== 1 ? 's' : ''}
                        {selectedCategory !== 'all' && ` in ${selectedCategory} category`}
                      </span>
                    )}
                  </div>
                </div>

                <div className="max-h-96 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 hover:scrollbar-thumb-gray-400 pr-2">
                  {loading ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {[...Array(6)].map((_, i) => (
                        <div key={i} className="animate-pulse">
                          <div className="bg-gray-200 h-32 rounded-2xl mb-2"></div>
                          <div className="h-4 bg-gray-200 rounded mb-1"></div>
                          <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {getFilteredProducts().map((product) => (
                        <div
                          key={product._id}
                          className={`group cursor-pointer rounded-2xl border-2 transition-all duration-300 hover:scale-105 ${
                            selectedProduct?._id === product._id
                              ? 'border-gray-600 bg-gray-50 shadow-lg'
                              : 'border-gray-200 hover:border-gray-400 bg-white'
                          }`}
                          onClick={() => handleProductSelect(product)}
                        >
                        <div className="relative overflow-hidden rounded-t-2xl">
                          <img
                            src={product.images?.[0]?.url || 'https://via.placeholder.com/300x300/f1f5f9/64748b?text=No+Image'}
                            alt={product.name}
                            className="w-full h-32 object-cover transition-transform duration-300 group-hover:scale-110"
                            onError={(e) => {
                              e.target.src = 'https://via.placeholder.com/300x300/f1f5f9/64748b?text=No+Image';
                            }}
                          />
                          {selectedProduct?._id === product._id && (
                            <div className="absolute top-3 right-3 w-6 h-6 bg-black rounded-full flex items-center justify-center">
                              <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                            </div>
                          )}
                        </div>
                        <div className="p-3">
                          <h3 className="font-semibold text-black text-sm mb-1 truncate">
                            {product.name}
                          </h3>
                          <p className="text-xs text-gray-500 capitalize font-medium">
                            {product.category}
                          </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Step 2: Photo Upload */}
              <div className="bg-white bg-opacity-90 backdrop-blur-md border border-gray-300 rounded-3xl p-8 shadow-xl">
                <div className="flex items-center mb-6">
                  <div className="w-10 h-10 bg-gray-200 rounded-2xl flex items-center justify-center mr-4">
                    <span className="text-black font-bold text-sm">02</span>
                  </div>
                  <h2 className="text-2xl font-bold text-black">
                    Upload Your Photo
                  </h2>
                </div>
                <PhotoUpload
                  onPhotoSelect={handlePhotoSelect}
                  selectedProduct={selectedProduct}
                />
              </div>

              {/* Analyze Button */}
              {selectedProduct && uploadedPhoto && !isAnalyzing && !recommendation && (
                <div className="bg-black rounded-3xl p-8 text-center shadow-xl">
                  <div className="text-white mb-4">
                    <svg className="w-12 h-12 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    <h3 className="text-xl font-bold mb-2">Ready for Analysis</h3>
                    <p className="text-gray-300 text-sm">
                      Our AI will analyze your photo and provide size recommendations
                    </p>
                  </div>
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={handleAnalyze}
                    className="w-full bg-white text-black hover:bg-gray-100 shadow-lg"
                  >
                    Start AI Analysis
                  </Button>
                </div>
              )}
            </div>

            {/* Right Column - Analysis & Results */}
            <div className="space-y-8">
              {/* Selected Product Info */}
              {selectedProduct && (
                <div className="bg-white bg-opacity-90 backdrop-blur-md border border-gray-300 rounded-3xl p-8 shadow-xl">
                  <h3 className="text-xl font-bold text-black mb-6">Selected Product</h3>
                  <div className="flex items-center space-x-6">
                    <div className="relative">
                      <img
                        src={selectedProduct.images?.[0]?.url || 'https://via.placeholder.com/80x80/f1f5f9/64748b?text=No+Image'}
                        alt={selectedProduct.name}
                        className="w-20 h-20 object-cover rounded-2xl shadow-lg"
                      />
                      <div className="absolute -top-2 -right-2 w-6 h-6 bg-black rounded-full flex items-center justify-center">
                        <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      </div>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-lg text-black mb-1">{selectedProduct.name}</h4>
                      <p className="text-sm text-gray-500 capitalize mb-3 font-medium">{selectedProduct.category}</p>
                      <div className="flex flex-wrap gap-2">
                        {selectedProduct.sizes?.map((size) => (
                          <span
                            key={size}
                            className="text-xs bg-gray-200 text-gray-700 px-3 py-1 rounded-full font-medium"
                          >
                            {size}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Progress Bar */}
              <ProgressBar
                isAnalyzing={isAnalyzing}
                onComplete={handleAnalysisComplete}
              />

              {/* Size Recommendation */}
              <SizeRecommendation
                recommendation={recommendation}
                product={selectedProduct}
                onTryAgain={handleTryAgain}
                onSubmitFeedback={handleSubmitFeedback}
              />

              {/* Instructions */}
              {!selectedProduct && (
                <div className="bg-gray-100 border border-gray-300 rounded-3xl p-8 shadow-lg">
                  <div className="text-center mb-6">
                    <div className="w-16 h-16 bg-black rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    </div>
                    <h3 className="text-xl font-bold text-black mb-2">
                      Photo Guidelines
                    </h3>
                    <p className="text-sm text-gray-600">
                      Follow these tips for the most accurate size recommendations
                    </p>
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center space-x-4 p-4 bg-white bg-opacity-80 rounded-xl">
                      <div className="w-2 h-2 bg-black rounded-full"></div>
                      <span className="text-gray-700 font-medium">Take photos in good lighting</span>
                    </div>
                    <div className="flex items-center space-x-4 p-4 bg-white bg-opacity-80 rounded-xl">
                      <div className="w-2 h-2 bg-black rounded-full"></div>
                      <span className="text-gray-700 font-medium">Wear fitted clothing for accurate measurements</span>
                    </div>
                    <div className="flex items-center space-x-4 p-4 bg-white bg-opacity-80 rounded-xl">
                      <div className="w-2 h-2 bg-black rounded-full"></div>
                      <span className="text-gray-700 font-medium">Stand straight and face the camera</span>
                    </div>
                    <div className="flex items-center space-x-4 p-4 bg-white bg-opacity-80 rounded-xl">
                      <div className="w-2 h-2 bg-black rounded-full"></div>
                      <span className="text-gray-700 font-medium">Upload clear, unblurred images</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default AIPage;