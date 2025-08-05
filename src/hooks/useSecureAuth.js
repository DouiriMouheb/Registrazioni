/**
 * Enhanced Authentication Hook with Security
 */

import { useAuth } from 'react-oidc-context';
import { useEffect, useState } from 'react';
import { validateSession, detectSuspiciousActivity, logSecurityEvent } from '../utils/security';
import userService from '../services/userService';
import { showError, showSuccess } from '../utils/toast';

export const useSecureAuth = () => {
  const auth = useAuth();
  const [internalUserId, setInternalUserId] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [isLoadingUser, setIsLoadingUser] = useState(false);
  const [authError, setAuthError] = useState(null);

  // Enhanced authentication state
  const isAuthenticated = auth.isAuthenticated && validateSession(auth.user);
  const isLoading = auth.isLoading || isLoadingUser;

  // Fetch internal user data when authenticated
  useEffect(() => {
    const fetchUserData = async () => {
      if (!isAuthenticated || !auth.user?.profile?.sub) return;

      setIsLoadingUser(true);
      setAuthError(null);

      try {
        const cognitoId = auth.user.profile.sub;
        const accessToken = auth.user.access_token || 'mock_token'; // Use mock token if not available

        // Check cache first
        let userData = userService.getCachedUser(cognitoId);
        
        if (!userData) {
          // Fetch from API (now using mock service)
          userData = await userService.getUserByCognitoId(cognitoId, accessToken);
        }

        if (userData?.data?.id) {
          setInternalUserId(userData.data.id);
          setUserProfile({
            ...auth.user.profile,
            internalId: userData.data.id,
            ...userData.data
          });
          
          logSecurityEvent('user_data_loaded', {
            cognitoId,
            internalUserId: userData.data.id
          });
        } else {
          throw new Error('Invalid user data structure');
        }

      } catch (error) {
        console.error('Error fetching user data:', error);
        setAuthError(error.message);
        
        // Check if user needs to be created in internal system
        if (error.message.includes('User not found')) {
          try {
            const cognitoProfile = userService.extractUserInfo(auth.user.profile);
            const newUser = await userService.createUserMapping(
              cognitoProfile.cognitoId,
              cognitoProfile,
              auth.user.access_token || 'mock_token'
            );
            
            if (newUser?.data?.id) {
              setInternalUserId(newUser.data.id);
              setUserProfile({
                ...auth.user.profile,
                internalId: newUser.data.id,
                ...newUser.data
              });
              showSuccess('User account created successfully');
              setAuthError(null);
            }
          } catch (createError) {
            console.error('Error creating user:', createError);
            setAuthError(`Failed to create user account: ${createError.message}`);
          }
        }
      } finally {
        setIsLoadingUser(false);
      }
    };

    fetchUserData();
  }, [isAuthenticated, auth.user?.profile?.sub]);

  // Monitor authentication state changes
  useEffect(() => {
    if (auth.error) {
      logSecurityEvent('auth_error', {
        error: auth.error.message,
        timestamp: Date.now()
      });
      setAuthError(auth.error.message);
    }
  }, [auth.error]);

  // Enhanced sign in with security monitoring
  const signIn = async () => {
    try {
      setAuthError(null);
      logSecurityEvent('signin_attempt', { timestamp: Date.now() });
      await auth.signinRedirect();
    } catch (error) {
      console.error('Sign in error:', error);
      setAuthError(error.message);
      detectSuspiciousActivity(null, 'signin_error');
      showError('Failed to sign in. Please try again.');
    }
  };

  // Enhanced sign out with complete cleanup
  const signOut = async () => {
    try {
      logSecurityEvent('signout_attempt', {
        userId: internalUserId,
        timestamp: Date.now()
      });

      // Set logout in progress flag
      localStorage.setItem('logout_in_progress', 'true');

      // Clear internal state
      setInternalUserId(null);
      setUserProfile(null);
      setAuthError(null);

      // Clear user service cache
      userService.clearUserCache();

      // Remove user from OIDC context
      await auth.removeUser();

      // Clear all storage
      sessionStorage.clear();
      localStorage.clear();

      // Redirect to Cognito logout
      const cognitoDomain = import.meta.env.VITE_COGNITO_HOSTED_UI_DOMAIN;
      const clientId = import.meta.env.VITE_COGNITO_CLIENT_ID;
      const logoutUri = import.meta.env.VITE_COGNITO_POST_LOGOUT_REDIRECT_URI;

      if (cognitoDomain && clientId && logoutUri) {
        window.location.href = `${cognitoDomain}/logout?client_id=${clientId}&logout_uri=${encodeURIComponent(logoutUri)}`;
      } else {
        // Fallback: redirect to home page
        window.location.href = '/';
      }

    } catch (error) {
      console.error('Sign out error:', error);
      setAuthError(error.message);
      showError('Error during sign out. Please close your browser.');
      
      // Force cleanup even if error occurs
      localStorage.clear();
      sessionStorage.clear();
      window.location.href = '/';
    }
  };

  // Silent token renewal
  const renewToken = async () => {
    try {
      if (auth.user) {
        await auth.signinSilent();
        logSecurityEvent('token_renewed', {
          userId: internalUserId,
          timestamp: Date.now()
        });
      }
    } catch (error) {
      console.error('Token renewal error:', error);
      logSecurityEvent('token_renewal_failed', {
        error: error.message,
        timestamp: Date.now()
      });
    }
  };

  // Update user profile
  const updateUserProfile = async (userData) => {
    if (!internalUserId || !auth.user?.access_token) {
      throw new Error('User not authenticated');
    }

    try {
      const updatedUser = await userService.updateUser(
        internalUserId,
        userData,
        auth.user.access_token
      );

      setUserProfile(prev => ({
        ...prev,
        ...updatedUser.data
      }));

      showSuccess('Profile updated successfully');
      return updatedUser;

    } catch (error) {
      console.error('Error updating profile:', error);
      showError(`Failed to update profile: ${error.message}`);
      throw error;
    }
  };

  // Check if user has specific permission
  const hasPermission = (permission) => {
    if (!userProfile || !userProfile.permissions) return false;
    return userProfile.permissions.includes(permission);
  };

  // Check if user has role
  const hasRole = (role) => {
    if (!userProfile || !userProfile.roles) return false;
    return userProfile.roles.includes(role);
  };

  return {
    // Auth state
    isAuthenticated,
    isLoading,
    user: auth.user,
    userProfile,
    internalUserId,
    error: authError || auth.error,
    
    // Auth methods
    signIn,
    signOut,
    renewToken,
    updateUserProfile,
    
    // Authorization helpers
    hasPermission,
    hasRole,
    
    // Raw auth object for advanced usage
    auth
  };
};
