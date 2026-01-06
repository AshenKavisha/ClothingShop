function Button({ children, variant = 'primary', size = 'md', onClick, className = '', ...props }) {
  const baseClasses = 'font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2';
  
  const variants = {
    primary: 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 focus:ring-primary-200',
    secondary: 'bg-primary-100 text-primary-700 hover:bg-primary-200 focus:ring-primary-300',
    accent: 'bg-soft-blue text-primary-600 hover:bg-accent-100 focus:ring-accent-200'
  };
  
  const sizes = {
    sm: 'px-3 py-2 text-sm',
    md: 'px-4 py-2.5 text-sm',
    lg: 'px-6 py-3 text-base'
  };

  return (
    <button
      className={`${baseClasses} ${variants[variant]} ${sizes[size]} ${className}`}
      onClick={onClick}
      {...props}
    >
      {children}
    </button>
  );
}

export default Button;