/**
 * User Service - Maps Cognito User ID to Internal System User ID
 * Implementation based on guid.md
 */

class UserService {
  constructor() {
    this.baseUrl = import.meta.env.VITE_API_BASE_URL || 'https://api.sinergia.cloud/api';
    this.tokenUrl = import.meta.env.VITE_SINERGIA_TOKEN_URL || 'https://api.sinergia.cloud/oauth/token';
    this.clientId = import.meta.env.VITE_SINERGIA_CLIENT_ID;
    this.clientSecret = import.meta.env.VITE_SINERGIA_CLIENT_SECRET;

    // Cache configuration
    this.cacheKeys = {
      userId: 'internal_user_id',
      userData: 'user_data',
      timestamp: 'cache_timestamp'
    };
    this.cacheExpiryHours = 1;
  }

  /**
   * Get OAuth2 access token for backend API
   */
  async getAccessToken() {
    try {
      const response = await fetch(this.tokenUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          grant_type: 'client_credentials',
          client_id: this.clientId,
          client_secret: this.clientSecret,
        }),
      });

      if (!response.ok) {
        throw new Error(`Token request failed: ${response.status}`);
      }

      const data = await response.json();
      return data.access_token;
    } catch (error) {
      console.error('Failed to get access token:', error);
      throw error;
    }
  }

  /**
   * Make authenticated API request
   */
  async makeAuthenticatedRequest(endpoint, accessToken, options = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    const config = {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  /**
   * Get user information by Cognito ID
   * This is the core method that maps Cognito Sub to Internal User ID
   */
  async getUserByCognitoId(cognitoId, accessToken = null) {
    try {
      const token = accessToken || await this.getAccessToken();
      
      // API endpoint that accepts Cognito ID and returns internal user data
      const endpoint = `/users/cognito/${cognitoId}`;
      const response = await this.makeAuthenticatedRequest(endpoint, token);

      // Cache the user data if successful
      if (response && response.data && response.data.id) {
        this.setCacheData(response.data.id, response);
      }

      return {
        success: true,
        data: response,
        message: `Successfully retrieved user for Cognito ID: ${cognitoId}`
      };

    } catch (error) {
      console.error('Failed to fetch user by Cognito ID:', error);
      return {
        success: false,
        error: {
          code: 'USER_API_ERROR',
          message: `Failed to fetch user: ${error.message}`,
          cognitoId
        }
      };
    }
  }

  /**
   * Get internal user ID with caching
   * Returns the internal system's user ID for the given Cognito user
   */
  async getSinergiaUserId(cognitoId, accessToken = null) {
    try {
      // First, try to get from cache
      const cachedUserId = this.getCachedUserId();
      if (cachedUserId) {
        return {
          success: true,
          userId: cachedUserId,
          fromCache: true
        };
      }

      // If not in cache, fetch from API
      const result = await this.getUserByCognitoId(cognitoId, accessToken);

      if (result.success && result.data?.data?.id) {
        return {
          success: true,
          userId: result.data.data.id.toString(),
          fromCache: false
        };
      } else {
        return {
          success: false,
          error: 'Failed to get user ID from API'
        };
      }
    } catch (error) {
      console.error('Failed to get internal user ID:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Get current user using Cognito context
   */
  async getCurrentUser(cognitoUser) {
    try {
      if (!cognitoUser || !cognitoUser.profile || !cognitoUser.profile.sub) {
        throw new Error('Invalid Cognito user context');
      }

      const cognitoId = cognitoUser.profile.sub; // This is the Cognito User ID
      const accessToken = cognitoUser.access_token;

      return await this.getUserByCognitoId(cognitoId, accessToken);

    } catch (error) {
      console.error('Failed to get current user:', error);
      return {
        success: false,
        error: {
          code: 'CURRENT_USER_ERROR',
          message: `Failed to get current user: ${error.message}`
        }
      };
    }
  }

  // Cache management methods
  setCacheData(userId, userData) {
    try {
      const timestamp = Date.now();
      localStorage.setItem(this.cacheKeys.userId, userId.toString());
      localStorage.setItem(this.cacheKeys.userData, JSON.stringify(userData));
      localStorage.setItem(this.cacheKeys.timestamp, timestamp.toString());
    } catch (error) {
      console.warn('Failed to cache user data:', error);
    }
  }

  getCachedUserId() {
    try {
      const userId = localStorage.getItem(this.cacheKeys.userId);
      const timestamp = localStorage.getItem(this.cacheKeys.timestamp);

      if (!userId || !timestamp) return null;

      const cacheAge = Date.now() - parseInt(timestamp);
      const maxAge = this.cacheExpiryHours * 60 * 60 * 1000;

      if (cacheAge > maxAge) {
        this.clearCache();
        return null;
      }

      return userId;
    } catch (error) {
      console.warn('Failed to get cached user ID:', error);
      return null;
    }
  }

  clearCache() {
    try {
      Object.values(this.cacheKeys).forEach(key => {
        localStorage.removeItem(key);
      });
    } catch (error) {
      console.warn('Failed to clear user cache:', error);
    }
  }

  isCacheValid() {
    const timestamp = localStorage.getItem(this.cacheKeys.timestamp);
    if (!timestamp) return false;

    const cacheAge = Date.now() - parseInt(timestamp);
    const maxAge = this.cacheExpiryHours * 60 * 60 * 1000;
    
    return cacheAge <= maxAge;
  }
}

export const userService = new UserService();
