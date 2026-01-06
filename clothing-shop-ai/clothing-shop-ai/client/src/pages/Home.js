import { useState, useEffect } from 'react';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import ProductGrid from '../components/product/ProductGrid';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import { productsAPI } from '../utils/api';

// Icons (using Heroicons style)
const CheckCircleIcon = () => (
  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const LightningBoltIcon = () => (
  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
  </svg>
);

const HeartIcon = () => (
  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
  </svg>
);

const ChevronLeftIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
  </svg>
);

const ChevronRightIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
  </svg>
);

const SparklesIcon = () => (
  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
  </svg>
);

const CameraIcon = () => (
  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentSlide, setCurrentSlide] = useState(0);

  // Hero slider images
  const heroSlides = [
    {
      id: 1,
      image: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=1200&h=600&fit=crop&auto=format",
      title: "AI-Powered Perfect Fit",
      subtitle: "Upload your photo and get personalized size recommendations with 95% accuracy",
      cta: "Try AI Size Guide",
      overlay: "from-black/70 to-black/40"
    },
    {
      id: 2,
      image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&h=600&fit=crop&auto=format",
      title: "Summer Collection 2025",
      subtitle: "Discover the latest trends with guaranteed perfect fit technology",
      cta: "Shop Collection",
      overlay: "from-black/70 to-black/40"
    },
    {
      id: 3,
      image: "https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=1200&h=600&fit=crop&auto=format",
      title: "Never Worry About Size Again",
      subtitle: "Join 50,000+ happy customers who love their perfect-fitting clothes",
      cta: "Learn More",
      overlay: "from-black/70 to-black/40"
    }
  ];

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  };

  // Auto-advance slides
  useEffect(() => {
    const timer = setInterval(nextSlide, 5000);
    return () => clearInterval(timer);
  }, []);

  // Load products from backend
  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Try to get featured products first, fallback to regular products
      let response;
      try {
        response = await productsAPI.getFeatured(8);
      } catch (featuredError) {
        console.log('Featured products not available, loading regular products');
        response = await productsAPI.getAll({ limit: 8 });
      }
      
      if (response.success) {
        // Handle both featured products response and regular products response
        const productsData = response.data.products || response.data || [];
        setProducts(productsData);
      } else {
        throw new Error(response.message || 'Failed to load products');
      }
    } catch (err) {
      console.error('Error loading products:', err);
      setError('Unable to load products. Please try again later.');
      // Set empty array to show empty state instead of loading forever
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header />
      
      <main className="flex-1">
        {/* Hero Slider Section */}
        <section className="relative h-[500px] md:h-[600px] lg:h-[700px] overflow-hidden">
          <div className="relative w-full h-full">
            {heroSlides.map((slide, index) => {
              const slideClasses = index === currentSlide 
                ? 'translate-x-0' 
                : index < currentSlide 
                  ? '-translate-x-full' 
                  : 'translate-x-full';
              
              return (
                <div
                  key={slide.id}
                  className={`absolute inset-0 transition-transform duration-1000 ease-in-out ${slideClasses}`}
                >
                  <div
                    className="w-full h-full bg-cover bg-center relative"
                    style={{ backgroundImage: `url(${slide.image})` }}
                  >
                    <div className={`absolute inset-0 bg-gradient-to-r ${slide.overlay}`}></div>
                    <div className="relative z-10 flex items-center justify-center h-full">
                      <div className="text-center text-white max-w-5xl mx-auto px-4">
                        <div className="mb-6">
                          <div className="inline-flex items-center bg-white/20 backdrop-blur-md px-4 py-2 rounded-full text-white text-sm font-medium mb-4">
                            <SparklesIcon />
                            <span className="ml-2">AI-Powered Fashion</span>
                          </div>
                        </div>
                        <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 tracking-tight leading-tight">
                          <span className="block">
                            {slide.title}
                          </span>
                        </h1>
                        <p className="text-xl md:text-2xl mb-8 text-gray-200 max-w-3xl mx-auto leading-relaxed">
                          {slide.subtitle}
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                          <a href="/ai" className="bg-white text-black hover:bg-gray-100 px-8 py-4 text-lg font-semibold rounded-xl shadow-2xl transform hover:scale-105 transition-all duration-300 inline-flex items-center justify-center">
                            <CameraIcon />
                            <span className="ml-2">{slide.cta}</span>
                          </a>
                          <button className="bg-transparent border-2 border-white text-white hover:bg-white hover:text-black px-8 py-4 text-lg font-semibold rounded-xl transition-all duration-300 inline-flex items-center justify-center">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                            </svg>
                            <span className="ml-2">Shop Now</span>
                          </button>
                        </div>
                        
                        {/* Trust indicators */}
                        <div className="mt-8 flex flex-wrap justify-center items-center gap-6 text-white/80 text-sm">
                          <div className="flex items-center space-x-2">
                            <CheckCircleIcon />
                            <span>95% Accuracy</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <HeartIcon />
                            <span>50,000+ Happy Customers</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <LightningBoltIcon />
                            <span>3-Second Results</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Navigation Arrows */}
          <button
            onClick={prevSlide}
            className="absolute left-4 top-1/2 transform -translate-y-1/2 z-20 bg-black bg-opacity-50 hover:bg-opacity-70 text-white p-2 rounded-full transition-all duration-300"
          >
            <ChevronLeftIcon />
          </button>
          <button
            onClick={nextSlide}
            className="absolute right-4 top-1/2 transform -translate-y-1/2 z-20 bg-black bg-opacity-50 hover:bg-opacity-70 text-white p-2 rounded-full transition-all duration-300"
          >
            <ChevronRightIcon />
          </button>

          {/* Slider Indicators */}
          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-20 flex space-x-2">
            {heroSlides.map((slide, index) => (
              <button
                key={`indicator-${slide.id}`}
                onClick={() => setCurrentSlide(index)}
                className={`w-3 h-3 rounded-full transition-all duration-300 ${
                  index === currentSlide 
                    ? 'bg-white scale-125 shadow-lg' 
                    : 'bg-white bg-opacity-60 hover:bg-opacity-80'
                }`}
              />
            ))}
          </div>
        </section>

        {/* Enhanced Features Section */}
        <section className="py-16 bg-gray-50 relative overflow-hidden">
          <div className="absolute inset-0 opacity-5">
            <div className="absolute top-20 left-10 w-32 h-32 bg-gray-300 rounded-full mix-blend-multiply filter blur-xl"></div>
            <div className="absolute top-40 right-10 w-40 h-40 bg-gray-400 rounded-full mix-blend-multiply filter blur-xl"></div>
          </div>
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-black mb-4">
                Why Choose StyleFit AI?
              </h2>
              <div className="w-16 h-1 bg-black mx-auto mb-4 rounded-full"></div>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
                Experience the future of online shopping with our cutting-edge AI technology
              </p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-6">
              <Card className="group p-6 text-center hover:shadow-lg hover:scale-102 transition-all duration-300 bg-white border border-gray-200">
                <div className="w-16 h-16 bg-gray-100 rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                  <CheckCircleIcon />
                </div>
                <h3 className="text-xl font-bold text-black mb-3">Perfect Fit Guaranteed</h3>
                <p className="text-gray-600 leading-relaxed">Our AI analyzes your body measurements from photos to recommend the ideal size with high accuracy</p>
              </Card>

              <Card className="group p-6 text-center hover:shadow-lg hover:scale-102 transition-all duration-300 bg-white border border-gray-200">
                <div className="w-16 h-16 bg-gray-100 rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                  <LightningBoltIcon />
                </div>
                <h3 className="text-xl font-bold text-black mb-3">Lightning Fast Results</h3>
                <p className="text-gray-600 leading-relaxed">Get precise size recommendations in seconds with our advanced AI processing technology</p>
              </Card>

              <Card className="group p-6 text-center hover:shadow-lg hover:scale-102 transition-all duration-300 bg-white border border-gray-200">
                <div className="w-16 h-16 bg-gray-100 rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                  <HeartIcon />
                </div>
                <h3 className="text-xl font-bold text-black mb-3">Love Your Purchase</h3>
                <p className="text-gray-600 leading-relaxed">Reduce returns and enjoy clothes that fit perfectly every time you shop with us</p>
              </Card>
            </div>

            {/* Call to Action */}
            <div className="text-center mt-12">
              <a href="/ai" className="bg-black hover:bg-gray-800 text-white px-8 py-3 text-lg font-semibold rounded-lg shadow-lg transform hover:scale-105 transition-all duration-300 inline-flex items-center">
                <SparklesIcon />
                <span className="ml-2">Experience AI Magic</span>
              </a>
            </div>
          </div>
        </section>

        {/* Enhanced Products Section */}
        <section className="py-16 bg-white relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-black mb-4">
                Featured Products
              </h2>
              <div className="w-16 h-1 bg-black mx-auto mb-4 rounded-full"></div>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
                Discover our latest collection with AI-powered size recommendations
              </p>
            </div>
            
            {/* Error Display */}
            {error && (
              <div className="text-center mb-8">
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 max-w-md mx-auto">
                  <p className="text-yellow-800">{error}</p>
                  <button 
                    onClick={loadProducts}
                    className="mt-2 text-yellow-600 hover:text-yellow-800 font-medium"
                  >
                    Try Again
                  </button>
                </div>
              </div>
            )}

            {/* Enhanced Product Grid */}
            <ProductGrid products={products} loading={loading} />

            {/* Newsletter Signup */}
            <div className="mt-16 bg-black rounded-2xl p-8 text-center text-white shadow-lg">
              <h3 className="text-2xl md:text-3xl font-bold mb-3">Stay Updated with StyleFit AI</h3>
              <p className="text-lg mb-6 text-gray-300 max-w-xl mx-auto">
                Get exclusive access to new features and special offers
              </p>
              <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="flex-1 px-4 py-3 rounded-lg text-black placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white focus:ring-opacity-50"
                />
                <button className="bg-white text-black hover:bg-gray-100 px-6 py-3 rounded-lg font-semibold shadow transition-all duration-300">
                  Subscribe
                </button>
              </div>
              <p className="text-sm text-gray-400 mt-3">No spam, unsubscribe anytime</p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default Home;