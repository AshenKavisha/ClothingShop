import { useState, useRef } from 'react';
import Button from '../ui/Button';
import Card from '../ui/Card';

function PhotoUpload({ onPhotoSelect, selectedProduct }) {
  const [dragActive, setDragActive] = useState(false);
  const [preview, setPreview] = useState(null);
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file) => {
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreview(e.target.result);
        onPhotoSelect(file, e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removePhoto = () => {
    setPreview(null);
    onPhotoSelect(null, null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const getUploadText = () => {
    if (!selectedProduct) return 'Select a product first';
    if (selectedProduct.category === 'shirt' || selectedProduct.category === 't-shirt') {
      return 'Upload your upper body photo (chest/torso)';
    }
    if (selectedProduct.category === 'pants' || selectedProduct.category === 'jeans') {
      return 'Upload your lower body photo (waist/hips)';
    }
    return 'Upload your photo for size analysis';
  };

  return (
    <Card className="p-6">
      <div className="text-center mb-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Upload Your Photo
        </h3>
        <p className="text-sm text-gray-600">
          {getUploadText()}
        </p>
      </div>

      {!preview ? (
        <div
          className={`
            relative border-2 border-dashed rounded-xl p-8 text-center transition-colors
            ${dragActive 
              ? 'border-primary-400 bg-primary-50' 
              : 'border-gray-300 hover:border-primary-300 hover:bg-gray-50'
            }
            ${!selectedProduct ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          `}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => selectedProduct && fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleChange}
            className="hidden"
            disabled={!selectedProduct}
          />
          
          <div className="space-y-4">
            <div className="w-16 h-16 mx-auto bg-primary-100 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
            
            <div>
              <p className="text-lg font-medium text-gray-900 mb-2">
                {dragActive ? 'Drop your photo here' : 'Choose a photo or drag it here'}
              </p>
              <p className="text-sm text-gray-500">
                PNG, JPG up to 10MB
              </p>
            </div>

            {selectedProduct && (
              <Button variant="primary" size="sm">
                Browse Files
              </Button>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="relative">
            <img
              src={preview}
              alt="Uploaded photo"
              className="w-full h-64 object-cover rounded-lg"
            />
            <button
              onClick={removePhoto}
              className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          <p className="text-center text-sm text-green-600 font-medium">
            ✓ Photo uploaded successfully
          </p>
        </div>
      )}
    </Card>
  );
}

export default PhotoUpload;