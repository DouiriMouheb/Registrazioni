/**
 * Security utilities for JWT validation and monitoring
 */

// JWT token validation
export const validateJwtToken = (token) => {
  if (!token) return false;
  
  try {
    // Basic JWT structure check
    const parts = token.split('.');
    if (parts.length !== 3) return false;
    
    // Decode payload
    const payload = JSON.parse(atob(parts[1]));
    
    // Check expiration
    const now = Math.floor(Date.now() / 1000);
    if (payload.exp && payload.exp < now) {
      console.warn('Token expired');
      return false;
    }
    
    // Check issuer (should match Cognito)
    const expectedIssuer = import.meta.env.VITE_COGNITO_AUTHORITY;
    if (payload.iss && expectedIssuer && payload.iss !== expectedIssuer) {
      console.warn('Invalid token issuer');
      return false;
    }
    
    // Check audience (should match client ID)
    const expectedAudience = import.meta.env.VITE_COGNITO_CLIENT_ID;
    if (payload.aud && expectedAudience && payload.aud !== expectedAudience) {
      console.warn('Invalid token audience');
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Token validation error:', error);
    return false;
  }
};

// Extract claims from JWT token
export const extractTokenClaims = (token) => {
  if (!token) return null;
  
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    
    return JSON.parse(atob(parts[1]));
  } catch (error) {
    console.error('Error extracting token claims:', error);
    return null;
  }
};

// XSS Protection - sanitize input
export const sanitizeInput = (input) => {
  if (!input) return '';
  
  return input
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
};

// Session integrity check
export const validateSession = (user) => {
  if (!user) return false;
  
  try {
    // Check if user object has required properties
    if (!user.profile || !user.profile.sub) {
      console.warn('Invalid user session - missing profile');
      return false;
    }
    
    // Check if access token is present and valid
    if (!user.access_token || !validateJwtToken(user.access_token)) {
      console.warn('Invalid or missing access token');
      return false;
    }
    
    // Check if ID token is present and valid
    if (!user.id_token || !validateJwtToken(user.id_token)) {
      console.warn('Invalid or missing ID token');
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Session validation error:', error);
    return false;
  }
};

// Security monitoring - log suspicious activities
export const logSecurityEvent = (event, details = {}) => {
  const timestamp = new Date().toISOString();
  const logEntry = {
    timestamp,
    event,
    details,
    userAgent: navigator.userAgent,
    url: window.location.href
  };
  
  console.warn('Security Event:', logEntry);
  
  // In production, send to security monitoring service
  // sendToSecurityService(logEntry);
};

// Check for suspicious activity patterns
export const detectSuspiciousActivity = (user, action) => {
  // Implement suspicious activity detection logic
  const suspiciousPatterns = [
    // Multiple failed attempts
    'multiple_failed_logins',
    // Unusual login times
    'unusual_login_time',
    // Geographic anomalies
    'geo_anomaly',
    // Token manipulation attempts
    'token_manipulation'
  ];
  
  // Log if suspicious pattern detected
  if (suspiciousPatterns.includes(action)) {
    logSecurityEvent('suspicious_activity', {
      user: user?.profile?.sub,
      action,
      timestamp: Date.now()
    });
  }
};

// Secure logout cleanup
export const secureLogoutCleanup = () => {
  try {
    // Clear all storage
    localStorage.clear();
    sessionStorage.clear();
    
    // Clear any cached data
    if ('caches' in window) {
      caches.keys().then(names => {
        names.forEach(name => {
          caches.delete(name);
        });
      });
    }
    
    // Log security event
    logSecurityEvent('secure_logout', {
      timestamp: Date.now()
    });
    
    return true;
  } catch (error) {
    console.error('Error during secure logout cleanup:', error);
    return false;
  }
};
