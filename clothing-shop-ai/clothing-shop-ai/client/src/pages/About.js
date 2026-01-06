import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';

// Black and White Icons
const BrainIcon = () => (
  <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none">
    <path d="M12 2C8.13 2 5 5.13 5 9c0 1.74.61 3.34 1.63 4.59C5.61 14.84 5 16.44 5 18.18c0 1.92 1.56 3.48 3.48 3.48h7.04c1.92 0 3.48-1.56 3.48-3.48 0-1.74-.61-3.34-1.63-4.59C18.39 12.34 19 10.74 19 9c0-3.87-3.13-7-7-7z" fill="#1a1a1a"/>
    <circle cx="9" cy="8" r="1" fill="white" opacity="0.8"/>
    <circle cx="15" cy="8" r="1" fill="white" opacity="0.8"/>
    <path d="M8 12h8" stroke="white" strokeWidth="1" strokeLinecap="round" opacity="0.6"/>
  </svg>
);

const LightningIcon = () => (
  <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none">
    <path d="M13 2L3 14h7v8l10-12h-7V2z" fill="#1a1a1a"/>
    <path d="M13 2L3 14h7v8l10-12h-7V2z" fill="white" opacity="0.3"/>
  </svg>
);

const ShieldIcon = () => (
  <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none">
    <path d="M12 2L4 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-8-3z" fill="#1a1a1a"/>
    <path d="M9 12l2 2 4-4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M12 2L4 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-8-3z" fill="white" opacity="0.2"/>
  </svg>
);

const HeartIcon = () => (
  <svg className="w-12 h-12" viewBox="0 0 24 24" fill="none">
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" fill="#1a1a1a"/>
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" fill="white" opacity="0.3"/>
  </svg>
);

const RocketIcon = () => (
  <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none">
    <path d="M12 2C8 2 6 6 6 10c0 1.5.5 3 1.5 4L6 16.5c-.5.5-.5 1.5 0 2l.5.5c.5.5 1.5.5 2 0L10.5 17.5c1 1 2.5 1.5 4 1.5 4 0 8-2 8-6V2h-10.5z" fill="#1a1a1a"/>
    <circle cx="15" cy="8" r="2" fill="white" opacity="0.8"/>
    <path d="M6 20c0-2 2-4 4-4" stroke="#666" strokeWidth="2" strokeLinecap="round"/>
    <path d="M4 22c0-2 2-4 4-4" stroke="#666" strokeWidth="2" strokeLinecap="round"/>
  </svg>
);

const TargetIcon = () => (
  <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="10" fill="#1a1a1a"/>
    <circle cx="12" cy="12" r="6" fill="white" opacity="0.9"/>
    <circle cx="12" cy="12" r="3" fill="#1a1a1a"/>
    <circle cx="12" cy="12" r="1" fill="white"/>
  </svg>
);

function About() {
  const features = [
    {
      icon: <BrainIcon />,
      title: "AI-Powered Analysis",
      description: "Our advanced machine learning algorithms analyze your body proportions from photos to provide accurate size recommendations with 95% precision.",
      color: "from-gray-100 to-gray-200"
    },
    {
      icon: <LightningIcon />,
      title: "Lightning Fast Results",
      description: "Get size recommendations in under 3 seconds. No waiting, no complicated measurements - just upload and get your perfect fit instantly.",
      color: "from-gray-100 to-gray-200"
    },
    {
      icon: <ShieldIcon />,
      title: "Privacy & Security First",
      description: "Your photos are processed securely with end-to-end encryption and never stored. We prioritize your privacy and data security above all.",
      color: "from-gray-100 to-gray-200"
    }
  ];

  const stats = [
    { number: "95%", label: "Accuracy Rate" },
    { number: "50K+", label: "Happy Customers" },
    { number: "2.3s", label: "Average Analysis Time" },
    { number: "89%", label: "Return Reduction" }
  ];

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative bg-black py-24 overflow-hidden">
          {/* Background image with overlay */}
          <div 
            className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-20"
            style={{ 
              backgroundImage: `url('https://static.nike.com/a/images/t_PDP_1728_v1/f_auto,q_auto:eco,u_126ab356-44d8-4a06-89b4-fcdcc8df0245,c_scale,fl_relative,w_1.0,h_1.0,fl_layer_apply/9909210d-48ba-459e-96f4-faab32a41ce7/WMNS+AIR+JORDAN+1+LOW.png')` 
            }}
          ></div>
          
          {/* Animated particles */}
          <div className="absolute inset-0">
            <div className="absolute top-20 left-[10%] w-2 h-2 bg-white rounded-full animate-ping opacity-50"></div>
            <div className="absolute top-40 right-[15%] w-1 h-1 bg-gray-300 rounded-full animate-pulse"></div>
            <div className="absolute bottom-32 left-[20%] w-1.5 h-1.5 bg-white rounded-full animate-ping opacity-50" style={{animationDelay: '1s'}}></div>
            <div className="absolute top-60 right-[25%] w-1 h-1 bg-gray-400 rounded-full animate-pulse" style={{animationDelay: '2s'}}></div>
          </div>
          
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
            {/* Company badge */}
            <div className="inline-flex items-center bg-white/10 backdrop-blur-md border border-white/20 px-6 py-3 rounded-full text-white text-sm font-medium mb-8">
              <div className="w-2 h-2 bg-white rounded-full mr-3 animate-pulse"></div>
              <span>Revolutionizing Fashion with AI</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-8 leading-tight">
              About{' '}
              <span className="text-gray-300">
                StyleFit AI
              </span>
            </h1>
            
            <p className="text-xl md:text-2xl text-gray-300 mb-10 max-w-4xl mx-auto leading-relaxed">
              We're revolutionizing online shopping by solving the biggest problem in e-commerce: 
              finding the right size. Our cutting-edge AI technology makes perfect fit recommendations from just a photo.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              <button className="bg-white text-black hover:bg-gray-100 px-8 py-4 text-lg font-semibold rounded-xl shadow-2xl transform hover:scale-105 transition-all duration-300 inline-flex items-center">
           
                <span className="ml-2">Try AI Size Guide</span>
              </button>
              
            </div>
            
            {/* Key metrics */}
            <div className="grid grid-cols-3 gap-8 max-w-2xl mx-auto">
              <div className="text-center">
                <div className="text-3xl font-bold text-gray-300 mb-2">95%</div>
                <div className="text-gray-400 text-sm">Accuracy Rate</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-gray-300 mb-2">50K+</div>
                <div className="text-gray-400 text-sm">Happy Users</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-gray-300 mb-2">2.3s</div>
                <div className="text-gray-400 text-sm">Avg Response</div>
              </div>
            </div>
          </div>
        </section>

        {/* Mission Section */}
        <section className="py-20 bg-gray-50 relative overflow-hidden">
          {/* Background image */}
          <div 
            className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-5"
            style={{ 
              backgroundImage: `url('https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1200&h=800&fit=crop&auto=format')` 
            }}
          ></div>
          
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              <div>
                <div className="flex items-center mb-6">
                  <TargetIcon />
                  <h2 className="text-3xl md:text-4xl font-bold text-black ml-4">
                    Our Mission
                  </h2>
                </div>
                <p className="text-gray-600 text-lg leading-relaxed mb-6">
                  To eliminate the guesswork from online clothing shopping. We believe everyone deserves 
                  clothes that fit perfectly, and technology should make that easier, not harder.
                </p>
                <p className="text-gray-600 text-lg leading-relaxed mb-8">
                  Founded by a team of AI researchers and fashion industry veterans, StyleFit AI combines 
                  cutting-edge computer vision with deep understanding of clothing fit and sizing.
                </p>
                <div className="space-y-4">
                  <div className="flex items-center space-x-4 p-3 bg-gray-100 rounded-lg">
                    <div className="w-3 h-3 bg-black rounded-full"></div>
                    <span className="text-gray-700 font-medium">Reduce returns and exchanges by 89%</span>
                  </div>
                  <div className="flex items-center space-x-4 p-3 bg-gray-100 rounded-lg">
                    <div className="w-3 h-3 bg-black rounded-full"></div>
                    <span className="text-gray-700 font-medium">Increase customer satisfaction dramatically</span>
                  </div>
                  <div className="flex items-center space-x-4 p-3 bg-gray-100 rounded-lg">
                    <div className="w-3 h-3 bg-black rounded-full"></div>
                    <span className="text-gray-700 font-medium">Make shopping more sustainable and eco-friendly</span>
                  </div>
                </div>
              </div>
              <div className="relative">
                {/* Background for card */}
                <div 
                  className="absolute inset-0 bg-cover bg-center rounded-3xl opacity-20"
                  style={{ 
                    backgroundImage: `url('https://images.unsplash.com/photo-1573164713714-d95e436ab8d6?w=600&h=400&fit=crop&auto=format')` 
                  }}
                ></div>
                <div className="bg-gray-100 rounded-3xl p-8 text-center shadow-xl relative z-10">
                  <div className="w-28 h-28 bg-white rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                    <HeartIcon />
                  </div>
                  <h3 className="text-2xl md:text-3xl font-bold text-black mb-4">
                    Built with Passion
                  </h3>
                  <p className="text-gray-600 text-lg leading-relaxed">
                    Every line of code, every algorithm, and every feature is crafted with care to 
                    make your shopping experience delightful and stress-free.
                  </p>
                  <div className="mt-6 flex justify-center space-x-2">
                    {[...Array(5)].map((_, i) => (
                      <div key={`heart-${i}`} className="w-2 h-2 bg-gray-400 rounded-full animate-pulse" style={{animationDelay: `${i * 200}ms`}}></div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20 bg-white relative overflow-hidden">
          {/* Background image */}
          <div 
            className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-5"
            style={{ 
              
            }}
          ></div>
          
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-black mb-6">
                How It Works
              </h2>
              <div className="w-16 h-1 bg-black mx-auto mb-6 rounded-full"></div>
              <p className="text-gray-600 max-w-2xl mx-auto text-lg leading-relaxed">
                Our AI technology analyzes your photo to understand your body measurements 
                and recommends the perfect size for any clothing item.
              </p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
              {features.map((feature, index) => (
                <Card key={feature.title} className="group p-8 text-center hover:shadow-xl hover:scale-105 transition-all duration-500 bg-white border border-gray-200 shadow-lg relative overflow-hidden">
                  <div className="absolute inset-0 bg-gray-100 opacity-0 group-hover:opacity-30 transition-opacity duration-500"></div>
                  <div className="relative z-10">
                    <div className="w-20 h-20 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                      {feature.icon}
                    </div>
                    <h3 className="text-xl font-bold text-black mb-4 group-hover:text-gray-700 transition-colors">
                      {feature.title}
                    </h3>
                    <p className="text-gray-600 leading-relaxed">
                      {feature.description}
                    </p>
                    <div className="mt-6 w-full h-1 bg-gray-200 rounded-full overflow-hidden">
                      <div className="h-full bg-black rounded-full transform -translate-x-full group-hover:translate-x-0 transition-transform duration-1000"></div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-20 bg-gray-50 relative overflow-hidden">
          {/* Background image */}
          <div 
            className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-5"
            style={{ 
              
            }}
          ></div>
          
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-black mb-6">
                Trusted by Thousands
              </h2>
              <div className="w-16 h-1 bg-black mx-auto mb-6 rounded-full"></div>
              <p className="text-gray-600 text-lg">
                Real numbers from real customers who love their perfect fits
              </p>
            </div>
            
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
              {stats.map((stat) => (
                <div key={stat.label} className="text-center group">
                  <div className="bg-white rounded-2xl p-6 group-hover:shadow-lg transition-all duration-300 border border-gray-200">
                    <div className="text-4xl md:text-5xl font-bold text-black mb-3">
                      {stat.number}
                    </div>
                    <div className="text-gray-600 font-semibold text-sm uppercase tracking-wide">
                      {stat.label}
                    </div>
                    <div className="mt-3 w-full h-1 bg-gray-200 rounded-full overflow-hidden">
                      <div className="h-full bg-black rounded-full group-hover:animate-pulse"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-black relative overflow-hidden">
          {/* Background image */}
          <div 
            className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-10"
            style={{ 

            }}
          ></div>
          
          {/* Background animations */}
          <div className="absolute inset-0">
            <div className="absolute top-20 left-20 w-32 h-32 bg-white rounded-full opacity-10 animate-pulse"></div>
            <div className="absolute bottom-20 right-20 w-40 h-40 bg-white rounded-full opacity-5 animate-bounce"></div>
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-white rounded-full opacity-5"></div>
          </div>
          
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-white bg-opacity-20 backdrop-blur-sm rounded-2xl mb-8">
              <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
              </svg>
            </div>
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">
              Ready to Find Your Perfect Fit?
            </h2>
            <p className="text-xl text-gray-300 mb-10 max-w-2xl mx-auto leading-relaxed">
              Join thousands of happy customers who never worry about sizing again. 
              Experience the future of online shopping today.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="bg-white text-black hover:bg-gray-100 px-8 py-4 text-lg font-semibold rounded-xl shadow-xl transform hover:scale-105 transition-all duration-300 inline-flex items-center">
                <span className="ml-2">Try AI Size Guide</span>
              </button>
              <button className="border-2 border-white text-white hover:bg-white hover:text-black px-8 py-4 text-lg font-semibold rounded-xl transition-all duration-300 inline-flex items-center">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                <span className="ml-2">Browse Products</span>
              </button>
            </div>
            
            {/* Trust indicators */}
            <div className="mt-12 flex flex-wrap justify-center items-center gap-8 text-gray-300 text-sm">
              <div className="flex items-center space-x-2">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.293l-3-3a1 1 0 00-1.414 0l-3 3a1 1 0 001.414 1.414L9 9.414V13a1 1 0 102 0V9.414l1.293 1.293a1 1 0 001.414-1.414z" clipRule="evenodd" />
                </svg>
                <span>50,000+ Happy Users</span>
              </div>
              <div className="flex items-center space-x-2">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span>100% Secure & Private</span>
              </div>
              <div className="flex items-center space-x-2">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd" />
                </svg>
                <span>Lightning Fast Results</span>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default About;