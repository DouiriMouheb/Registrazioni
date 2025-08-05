/**
 * React Hook for Sinergia User Management
 * Implementation based on guid.md
 */

import { useState, useEffect } from 'react';
import { useAuth } from 'react-oidc-context';
import { userService } from '../services/userService';

export const useSinergiaUser = () => {
  const auth = useAuth();
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [sinergiaUserId, setSinergiaUserId] = useState(null);

  // Get current user data
  const getCurrentUser = async () => {
    if (!auth.user) {
      setError('No authenticated user');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await userService.getCurrentUser(auth.user);

      if (result.success) {
        setUserData(result.data);
        if (result.data?.data?.id) {
          setSinergiaUserId(result.data.data.id.toString());
        }
      } else {
        setError(result.error?.message || 'Failed to fetch user data');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Get internal user ID
  const getSinergiaUserId = async () => {
    try {
      if (sinergiaUserId) return sinergiaUserId;

      const cachedId = userService.getCachedUserId();
      if (cachedId) {
        setSinergiaUserId(cachedId);
        return cachedId;
      }

      if (!auth.user?.profile?.sub) {
        console.warn('No authenticated user available for ID lookup');
        return null;
      }

      const result = await userService.getSinergiaUserId(
        auth.user.profile.sub,
        auth.user.access_token
      );

      if (result.success) {
        setSinergiaUserId(result.userId);
        return result.userId;
      } else {
        console.error('Failed to get internal user ID:', result.error);
        return null;
      }
    } catch (error) {
      console.error('Error in getSinergiaUserId:', error);
      return null;
    }
  };

  // Auto-load current user when auth changes
  useEffect(() => {
    if (auth.isAuthenticated && auth.user) {
      getCurrentUser();
      const cachedId = userService.getCachedUserId();
      if (cachedId) {
        setSinergiaUserId(cachedId);
      }
    } else {
      userService.clearCache();
      setSinergiaUserId(null);
      setUserData(null);
      setError(null);
    }
  }, [auth.isAuthenticated, auth.user]);

  return {
    userData,
    loading,
    error,
    getCurrentUser,
    getSinergiaUserId,
    // Helper to get Cognito ID from current user
    cognitoId: auth.user?.profile?.sub,
    // Internal user ID (cached)
    sinergiaUserId,
    isLoaded: !!userData && !loading,
    isCacheValid: userService.isCacheValid()
  };
};
