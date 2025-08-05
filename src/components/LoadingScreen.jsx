/**
 * Loading Screen Component
 * Displays during authentication process
 */

import { Loader2 } from 'lucide-react';

const LoadingScreen = ({ message = 'Loading...', subtitle = 'Please wait' }) => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center p-8 fade-in">
        <Loader2 className="h-12 w-12 text-blue-600 animate-spin mx-auto mb-4" />
        <h2 className="text-2xl font-semibold text-gray-900 mb-2">{message}</h2>
        <p className="text-gray-600">{subtitle}</p>
      </div>
    </div>
  );
};

export default LoadingScreen;
