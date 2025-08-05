/**
 * Error Screen Component
 * Displays authentication errors
 */

import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

const ErrorScreen = ({ error, onRetry, onGoHome }) => {
  const getErrorMessage = (error) => {
    if (!error) return 'An unknown error occurred';
    
    if (typeof error === 'string') return error;
    if (error.message) return error.message;
    if (error.error_description) return error.error_description;
    
    return 'Authentication failed';
  };

  const getErrorDetails = (error) => {
    if (error?.error) {
      return `Error Code: ${error.error}`;
    }
    return null;
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="text-center max-w-lg w-full fade-in">
        <AlertTriangle className="h-16 w-16 text-red-500 mx-auto mb-4" />
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">Authentication Error</h2>
        <p className="text-gray-600 mb-2">{getErrorMessage(error)}</p>
        
        {getErrorDetails(error) && (
          <p className="text-sm text-gray-500 mb-6">{getErrorDetails(error)}</p>
        )}
        
        <div className="flex gap-4 justify-center flex-wrap">
          {onRetry && (
            <button 
              onClick={onRetry}
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <RefreshCw size={20} />
              Try Again
            </button>
          )}
          
          {onGoHome && (
            <button 
              onClick={onGoHome}
              className="inline-flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              <Home size={20} />
              Go Home
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ErrorScreen;
