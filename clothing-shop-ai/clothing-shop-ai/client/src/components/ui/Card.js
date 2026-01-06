function Card({ children, className = '', hover = false, ...props }) {
  const baseClasses = 'bg-white rounded-xl shadow-sm border border-gray-100 transition-all duration-200';
  const hoverClasses = hover ? 'hover:shadow-md hover:border-gray-200 hover:-translate-y-1' : '';

  return (
    <div 
      className={`${baseClasses} ${hoverClasses} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export default Card;