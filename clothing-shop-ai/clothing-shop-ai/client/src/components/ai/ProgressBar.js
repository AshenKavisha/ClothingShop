import { useState, useEffect } from 'react';

function ProgressBar({ isAnalyzing, onComplete }) {
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);

  const analysisSteps = [
    'Uploading image...',
    'Analyzing body proportions...',
    'Measuring dimensions...',
    'Comparing with size charts...',
    'Generating recommendation...'
  ];

  useEffect(() => {
    if (isAnalyzing) {
      setProgress(0);
      setCurrentStep(0);
      
      const interval = setInterval(() => {
        setProgress(prev => {
          const newProgress = prev + Math.random() * 15 + 5;
          
          // Update step based on progress
          if (newProgress > 20 && currentStep < 1) setCurrentStep(1);
          if (newProgress > 40 && currentStep < 2) setCurrentStep(2);
          if (newProgress > 60 && currentStep < 3) setCurrentStep(3);
          if (newProgress > 80 && currentStep < 4) setCurrentStep(4);
          
          if (newProgress >= 100) {
            clearInterval(interval);
            setTimeout(() => {
              onComplete?.();
            }, 500);
            return 100;
          }
          
          return newProgress;
        });
      }, 300);

      return () => clearInterval(interval);
    }
  }, [isAnalyzing, currentStep, onComplete]);

  if (!isAnalyzing) return null;

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
      <div className="text-center mb-6">
        <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-primary-100 to-accent-100 rounded-full flex items-center justify-center">
          <div className="w-8 h-8 border-3 border-primary-300 border-t-primary-600 rounded-full animate-spin"></div>
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          AI Analysis in Progress
        </h3>
        <p className="text-sm text-gray-600">
          Our AI is analyzing your photo to find the perfect size
        </p>
      </div>

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-700">
            {analysisSteps[currentStep]}
          </span>
          <span className="text-sm text-gray-500">
            {Math.round(progress)}%
          </span>
        </div>
        
        <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-primary-500 to-accent-400 transition-all duration-300 ease-out rounded-full"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      {/* Steps Indicator */}
      <div className="flex justify-between items-center">
        {analysisSteps.map((step, index) => (
          <div 
            key={index}
            className={`flex flex-col items-center ${
              index <= currentStep ? 'text-primary-600' : 'text-gray-400'
            }`}
          >
            <div className={`
              w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium mb-1
              ${index <= currentStep 
                ? 'bg-primary-100 text-primary-600' 
                : 'bg-gray-100 text-gray-400'
              }
              ${index === currentStep ? 'ring-2 ring-primary-200' : ''}
            `}>
              {index < currentStep ? (
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              ) : (
                index + 1
              )}
            </div>
            <span className="text-xs text-center max-w-16 leading-tight hidden sm:block">
              {step.split(' ')[0]}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ProgressBar;