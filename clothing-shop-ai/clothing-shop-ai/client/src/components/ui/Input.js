function Input({ 
  label, 
  type = 'text', 
  placeholder, 
  value, 
  onChange, 
  error, 
  className = '',
  ...props 
}) {
  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-sm font-medium text-gray-700">
          {label}
        </label>
      )}
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className={`
          w-full px-4 py-3 border rounded-lg transition-colors duration-200
          focus:ring-2 focus:ring-primary-200 focus:border-primary-300 
          outline-none bg-white text-gray-900 placeholder-gray-400
          ${error ? 'border-red-300 focus:ring-red-200' : 'border-gray-200'}
          ${className}
        `}
        {...props}
      />
      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}
    </div>
  );
}

export default Input;