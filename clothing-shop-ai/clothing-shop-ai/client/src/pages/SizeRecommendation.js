import { useState } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';

function SizeRecommendation({ recommendation, product, onTryAgain, onSubmitFeedback }) {
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);

  if (!recommendation) return null;

  const { recommendedSize, confidence, reasoning, alternatives, fitPrediction } = recommendation;

  const getConfidenceColor = (confidence) => {
    if (confidence >= 80) return 'text-green-600 bg-green-50';
    if (confidence >= 60) return 'text-yellow-600 bg-yellow-50';
    return 'text-orange-600 bg-orange-50';
  };

  const getConfidenceIcon = (confidence) => {
    if (confidence >= 80) {
      return (
        <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
        </svg>
      );
    }
    if (confidence >= 60) {
      return (
        <svg className="w-5 h-5 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
        </svg>
      );
    }
    return (
      <svg className="w-5 h-5 text-orange-600" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
      </svg>
    );
  };

  const handleFeedbackSubmit = (feedback) => {
    if (onSubmitFeedback) {
      onSubmitFeedback(feedback);
      setFeedbackSubmitted(true);
      setShowFeedback(false);
    }
  };

  return (
    <Card className="p-6">
      <div className="text-center mb-6">
        <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-green-100 to-green-200 rounded-full flex items-center justify-center">
          <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">
          Size Recommendation Ready!
        </h3>
        <p className="text-gray-600">
          Based on your photo analysis for {product?.name}
        </p>
      </div>

      {/* Main Recommendation */}
      <div className="bg-gradient-to-br from-primary-50 to-accent-50 rounded-xl p-6 mb-6 text-center">
        <div className="mb-3">
          <span className="text-sm font-medium text-gray-600 uppercase tracking-wide">
            Recommended Size
          </span>
        </div>
        <div className="text-4xl font-bold text-primary-600 mb-3">
          {recommendedSize}
        </div>
        
        {/* Confidence Badge */}
        <div className={`inline-flex items-center space-x-2 px-3 py-2 rounded-full ${getConfidenceColor(confidence)}`}>
          {getConfidenceIcon(confidence)}
          <span className="text-sm font-medium">
            {confidence}% Confidence
          </span>
        </div>
      </div>

      {/* Analysis Reasons */}
      {reasoning && reasoning.length > 0 && (
        <div className="mb-6">
          <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
            <svg className="w-5 h-5 text-primary-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Why this size?
          </h4>
          <div className="space-y-2">
            {reasoning.map((reason, index) => (
              <div key={index} className="flex items-start space-x-3 text-sm">
                <div className="w-1.5 h-1.5 rounded-full bg-primary-400 mt-2 flex-shrink-0"></div>
                <span className="text-gray-700">{reason}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Alternative Sizes */}
      {alternatives && alternatives.length > 0 && (
        <div className="mb-6">
          <h4 className="font-semibold text-gray-900 mb-3">Alternative Options</h4>
          <div className="grid grid-cols-2 gap-3">
            {alternatives.map((alt, index) => (
              <div key={index} className="bg-gray-50 rounded-lg p-3 text-center">
                <div className="font-semibold text-gray-900">{alt.size}</div>
                <div className="text-xs text-gray-600 mt-1">{alt.note}</div>
                {alt.confidence && (
                  <div className="text-xs text-gray-500 mt-1">{alt.confidence}% confidence</div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex space-x-3 mb-4">
        <Button 
          variant="primary" 
          className="flex-1"
          onClick={() => window.open(`/product/${product?.id || product?._id}?size=${recommendedSize}`, '_blank')}
        >
          Shop This Size
        </Button>
        <Button 
          variant="secondary" 
          onClick={onTryAgain}
        >
          Try Again
        </Button>
      </div>

      {/* Feedback Section */}
      {onSubmitFeedback && !feedbackSubmitted && (
        <div className="border-t pt-4">
          {!showFeedback ? (
            <button
              onClick={() => setShowFeedback(true)}
              className="w-full text-sm text-gray-600 hover:text-gray-800 transition-colors"
            >
              Rate this recommendation
            </button>
          ) : (
            <div className="space-y-3">
              <h5 className="font-medium text-gray-900">How helpful was this recommendation?</h5>
              <div className="flex space-x-2">
                <button
                  onClick={() => handleFeedbackSubmit({ wasHelpful: true, fitRating: 5 })}
                  className="flex-1 bg-green-100 text-green-800 py-2 px-3 rounded-lg text-sm font-medium hover:bg-green-200 transition-colors"
                >
                  Very Helpful
                </button>
                <button
                  onClick={() => handleFeedbackSubmit({ wasHelpful: true, fitRating: 3 })}
                  className="flex-1 bg-yellow-100 text-yellow-800 py-2 px-3 rounded-lg text-sm font-medium hover:bg-yellow-200 transition-colors"
                >
                  Somewhat
                </button>
                <button
                  onClick={() => handleFeedbackSubmit({ wasHelpful: false, fitRating: 1 })}
                  className="flex-1 bg-red-100 text-red-800 py-2 px-3 rounded-lg text-sm font-medium hover:bg-red-200 transition-colors"
                >
                  Not Helpful
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {feedbackSubmitted && (
        <div className="border-t pt-4 text-center">
          <p className="text-sm text-green-600 font-medium">
            Thank you for your feedback!
          </p>
        </div>
      )}

      {/* Disclaimer */}
      <div className="mt-4 p-3 bg-yellow-50 rounded-lg">
        <p className="text-xs text-yellow-800">
          <strong>Note:</strong> Size recommendations are estimates based on AI analysis. 
          For best results, also check the size chart and consider your fit preferences.
        </p>
      </div>
    </Card>
  );
}

export default SizeRecommendation;