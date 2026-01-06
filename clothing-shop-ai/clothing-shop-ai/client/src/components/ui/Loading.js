function Loading({ size = 'md', text = 'Loading...', className = '' }) {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8'
  };

  return (
    <div className={`flex items-center justify-center space-x-2 ${className}`}>
      <div className={`${sizes[size]} animate-spin`}>
        <div className="w-full h-full border-2 border-primary-200 border-t-primary-500 rounded-full"></div>
      </div>
      {text && (
        <span className="text-gray-600 text-sm">{text}</span>
      )}
    </div>
  );
}

export default Loading;