import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Button from '../ui/Button';
import { authAPI, isAuthenticated, getCurrentUser } from '../../utils/api';

function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Check authentication status on mount
  useEffect(() => {
    if (isAuthenticated()) {
      setUser(getCurrentUser());
    }
  }, []);

  // Check if current path is active
  const isActive = (path) => {
    return location.pathname === path;
  };

  const handleLogout = async () => {
    try {
      setLoading(true);
      await authAPI.logout();
      setUser(null);
      navigate('/', { replace: true });
    } catch (error) {
      console.error('Logout error:', error);
      // Clear local state anyway
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="text-2xl font-bold text-black hover:text-gray-700 transition-all duration-200">
              StyleFit AI
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link 
              to="/" 
              className={`transition-colors duration-200 ${
                isActive('/') 
                  ? 'text-black font-medium border-b-2 border-black pb-1' 
                  : 'text-gray-600 hover:text-black'
              }`}
            >
              Home
            </Link>
            <Link 
              to="/about" 
              className={`transition-colors duration-200 ${
                isActive('/about') 
                  ? 'text-black font-medium border-b-2 border-black pb-1' 
                  : 'text-gray-600 hover:text-black'
              }`}
            >
              About
            </Link>
            <Link 
              to="/ai" 
              className={`transition-colors duration-200 ${
                isActive('/ai') 
                  ? 'text-black font-medium border-b-2 border-black pb-1' 
                  : 'text-gray-600 hover:text-black'
              }`}
            >
              AI Size Guide
            </Link>
            <Link 
              to="/contact" 
              className={`transition-colors duration-200 ${
                isActive('/contact') 
                  ? 'text-black font-medium border-b-2 border-black pb-1' 
                  : 'text-gray-600 hover:text-black'
              }`}
            >
              Contact
            </Link>
          </nav>

          {/* Auth Buttons */}
          <div className="hidden md:flex items-center space-x-3">
            {user ? (
              <div className="flex items-center space-x-3">
                <span className="text-sm text-gray-600">
                  Welcome, {user.firstName}
                </span>
                <button
                  onClick={handleLogout}
                  disabled={loading}
                  className="border border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400 px-6 py-2 rounded-lg font-medium transition-all duration-200 min-w-[80px] disabled:opacity-50"
                >
                  {loading ? 'Logging out...' : 'Logout'}
                </button>
              </div>
            ) : (
              <>
                <Link to="/login">
                  <button className="border border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400 px-6 py-2 rounded-lg font-medium transition-all duration-200 min-w-[80px]">
                    Login
                  </button>
                </Link>
                <Link to="/register">
                  <button className="bg-black text-white hover:bg-gray-800 border border-black px-6 py-2 rounded-lg font-medium transition-all duration-200 min-w-[80px]">
                    Sign Up
                  </button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors duration-200"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-200 bg-white">
            <div className="flex flex-col space-y-3">
              <Link 
                to="/" 
                className={`py-2 transition-colors duration-200 ${
                  isActive('/') 
                    ? 'text-black font-medium' 
                    : 'text-gray-600 hover:text-black'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                Home
              </Link>
              <Link 
                to="/about" 
                className={`py-2 transition-colors duration-200 ${
                  isActive('/about') 
                    ? 'text-black font-medium' 
                    : 'text-gray-600 hover:text-black'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                About
              </Link>
              <Link 
                to="/ai" 
                className={`py-2 transition-colors duration-200 ${
                  isActive('/ai') 
                    ? 'text-black font-medium' 
                    : 'text-gray-600 hover:text-black'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                AI Size Guide
              </Link>
              <Link 
                to="/gift-vouchers" 
                className={`py-2 transition-colors duration-200 ${
                  isActive('/gift-vouchers') 
                    ? 'text-black font-medium' 
                    : 'text-gray-600 hover:text-black'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                Gift Vouchers
              </Link>
              <Link 
                to="/contact" 
                className={`py-2 transition-colors duration-200 ${
                  isActive('/contact') 
                    ? 'text-black font-medium' 
                    : 'text-gray-600 hover:text-black'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                Contact
              </Link>
              
              {/* Mobile Auth Bugiftttons */}
              {user ? (
                <div className="pt-3 space-y-3">
                  <p className="text-sm text-gray-600">Welcome, {user.firstName}</p>
                  <button
                    onClick={() => {
                      handleLogout();
                      setIsMenuOpen(false);
                    }}
                    disabled={loading}
                    className="w-full border border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400 px-6 py-2 rounded-lg font-medium transition-all duration-200 disabled:opacity-50"
                  >
                    {loading ? 'Logging out...' : 'Logout'}
                  </button>
                </div>
              ) : (
                <div className="flex space-x-3 pt-3">
                  <Link to="/login" onClick={() => setIsMenuOpen(false)}>
                    <button className="border border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400 px-6 py-2 rounded-lg font-medium transition-all duration-200 min-w-[80px]">
                      Login
                    </button>
                  </Link>
                  <Link to="/register" onClick={() => setIsMenuOpen(false)}>
                    <button className="bg-black text-white hover:bg-gray-800 border border-black px-6 py-2 rounded-lg font-medium transition-all duration-200 min-w-[80px]">
                      Sign Up
                    </button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

export default Header;