/**
 * Protected Route Component
 * Route protection wrapper
 */

import { useSecureAuth } from '../hooks/useSecureAuth';
import LoadingScreen from './LoadingScreen';
import LoginScreen from './LoginScreen';
import ErrorScreen from './ErrorScreen';

const ProtectedRoute = ({ children, requiredPermission = null, requiredRole = null }) => {
  const { isAuthenticated, isLoading, error, hasPermission, hasRole } = useSecureAuth();

  // Show loading screen while authenticating
  if (isLoading) {
    return <LoadingScreen message="Verifying authentication..." />;
  }

  // Show error screen if authentication failed
  if (error) {
    return (
      <ErrorScreen 
        error={error}
        onRetry={() => window.location.reload()}
        onGoHome={() => window.location.href = '/'}
      />
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <LoginScreen />;
  }

  // Check permissions if required
  if (requiredPermission && !hasPermission(requiredPermission)) {
    return (
      <ErrorScreen 
        error={`Access denied. Required permission: ${requiredPermission}`}
        onGoHome={() => window.location.href = '/'}
      />
    );
  }

  // Check roles if required
  if (requiredRole && !hasRole(requiredRole)) {
    return (
      <ErrorScreen 
        error={`Access denied. Required role: ${requiredRole}`}
        onGoHome={() => window.location.href = '/'}
      />
    );
  }

  // Render protected content
  return children;
};

export default ProtectedRoute;
