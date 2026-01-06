import Card from '../ui/Card';
import Button from '../ui/Button';

function ProductCard({ product }) {
  const { id, name, price, images, category, sizes } = product;
  
  // Get primary image or first image
  const primaryImage = images?.find(img => img.isPrimary) || images?.[0];
  const imageUrl = primaryImage?.url;
  const imageAlt = primaryImage?.alt || name;

  return (
    <Card hover className="p-0 overflow-hidden">
      {/* Product Image */}
      <div className="aspect-square overflow-hidden bg-gray-50">
        <img
          src={imageUrl}
          alt={imageAlt}
          className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/400x400/f1f5f9/64748b?text=No+Image';
          }}
        />
      </div>

      {/* Product Info */}
      <div className="p-4">
        <div className="mb-2">
          <span className="text-xs text-primary-500 font-medium uppercase tracking-wide">
            {category}
          </span>
        </div>
        
        <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
          {name}
        </h3>
        
        <div className="flex items-center justify-between mb-4">
          <span className="text-lg font-bold text-gray-900">
            ${price}
          </span>
          <div className="flex items-center space-x-1">
            {sizes?.slice(0, 3).map((size, index) => (
              <span
                key={index}
                className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded"
              >
                {size}
              </span>
            ))}
            {sizes?.length > 3 && (
              <span className="text-xs text-gray-400">+{sizes.length - 3}</span>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-2">
          <Button 
            variant="primary" 
            size="sm" 
            className="flex-1"
            onClick={() => console.log('View product:', id)}
          >
            View Details
          </Button>
          <Button 
            variant="accent" 
            size="sm"
            onClick={() => console.log('Find size for:', id)}
          >
            Find My Size
          </Button>
        </div>
      </div>
    </Card>
  );
}

export default ProductCard;