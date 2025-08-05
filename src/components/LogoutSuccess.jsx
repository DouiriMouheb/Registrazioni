/**
 * Logout Success Component
 * Handles post-logout redirect
 */

import { useEffect } from 'react';
import { CheckCircle, Home } from 'lucide-react';

const LogoutSuccess = () => {
  useEffect(() => {
    // Clear any remaining logout flags
    localStorage.removeItem('logout_in_progress');
    
    // Optional: Auto-redirect after a few seconds
    const timer = setTimeout(() => {
      window.location.href = '/';
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  const handleGoHome = () => {
    window.location.href = '/';
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center p-8 max-w-md w-full fade-in">
        <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">Successfully Signed Out</h2>
        <p className="text-gray-600 mb-6">
          You have been securely signed out of your account.
          All sessions have been terminated.
        </p>
        
        <div className="mb-6">
          <button 
            onClick={handleGoHome}
            className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Home size={20} />
            Return to Home
          </button>
        </div>

        <div className="text-sm text-gray-500">
          <p>You will be automatically redirected in 5 seconds...</p>
        </div>
      </div>
    </div>
  );
};

export default LogoutSuccess;
