/**
 * Application Context
 * Global application state management
 */

import { createContext, useContext, useReducer, useEffect } from 'react';
import { useSecureAuth } from '../hooks/useSecureAuth';

// Initial state
const initialState = {
  theme: 'light',
  notifications: [],
  preferences: {
    emailNotifications: true,
    smsNotifications: false,
    language: 'en',
    timezone: 'UTC'
  },
  cache: {},
  errors: []
};

// Action types
const actionTypes = {
  SET_THEME: 'SET_THEME',
  ADD_NOTIFICATION: 'ADD_NOTIFICATION',
  REMOVE_NOTIFICATION: 'REMOVE_NOTIFICATION',
  UPDATE_PREFERENCES: 'UPDATE_PREFERENCES',
  SET_CACHE: 'SET_CACHE',
  CLEAR_CACHE: 'CLEAR_CACHE',
  ADD_ERROR: 'ADD_ERROR',
  CLEAR_ERRORS: 'CLEAR_ERRORS',
  RESET_STATE: 'RESET_STATE'
};

// Reducer
const appReducer = (state, action) => {
  switch (action.type) {
    case actionTypes.SET_THEME:
      return {
        ...state,
        theme: action.payload
      };

    case actionTypes.ADD_NOTIFICATION:
      return {
        ...state,
        notifications: [...state.notifications, {
          id: Date.now(),
          ...action.payload
        }]
      };

    case actionTypes.REMOVE_NOTIFICATION:
      return {
        ...state,
        notifications: state.notifications.filter(n => n.id !== action.payload)
      };

    case actionTypes.UPDATE_PREFERENCES:
      return {
        ...state,
        preferences: {
          ...state.preferences,
          ...action.payload
        }
      };

    case actionTypes.SET_CACHE:
      return {
        ...state,
        cache: {
          ...state.cache,
          [action.payload.key]: {
            data: action.payload.data,
            timestamp: Date.now()
          }
        }
      };

    case actionTypes.CLEAR_CACHE:
      return {
        ...state,
        cache: {}
      };

    case actionTypes.ADD_ERROR:
      return {
        ...state,
        errors: [...state.errors, {
          id: Date.now(),
          ...action.payload
        }]
      };

    case actionTypes.CLEAR_ERRORS:
      return {
        ...state,
        errors: []
      };

    case actionTypes.RESET_STATE:
      return initialState;

    default:
      return state;
  }
};

// Create context
const AppContext = createContext();

// Provider component
export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const { isAuthenticated, userProfile } = useSecureAuth();

  // Load preferences from localStorage on mount
  useEffect(() => {
    const savedPreferences = localStorage.getItem('app_preferences');
    if (savedPreferences) {
      try {
        const preferences = JSON.parse(savedPreferences);
        dispatch({
          type: actionTypes.UPDATE_PREFERENCES,
          payload: preferences
        });
      } catch (error) {
        console.error('Error loading saved preferences:', error);
      }
    }

    const savedTheme = localStorage.getItem('app_theme');
    if (savedTheme) {
      dispatch({
        type: actionTypes.SET_THEME,
        payload: savedTheme
      });
    }
  }, []);

  // Save preferences to localStorage when they change
  useEffect(() => {
    localStorage.setItem('app_preferences', JSON.stringify(state.preferences));
  }, [state.preferences]);

  // Save theme to localStorage when it changes
  useEffect(() => {
    localStorage.setItem('app_theme', state.theme);
    document.documentElement.setAttribute('data-theme', state.theme);
  }, [state.theme]);

  // Clear state on logout
  useEffect(() => {
    if (!isAuthenticated) {
      dispatch({ type: actionTypes.RESET_STATE });
    }
  }, [isAuthenticated]);

  // Action creators
  const actions = {
    setTheme: (theme) => {
      dispatch({ type: actionTypes.SET_THEME, payload: theme });
    },

    addNotification: (notification) => {
      dispatch({ type: actionTypes.ADD_NOTIFICATION, payload: notification });
      
      // Auto-remove notification after delay
      if (notification.autoRemove !== false) {
        const delay = notification.duration || 5000;
        setTimeout(() => {
          actions.removeNotification(notification.id || Date.now());
        }, delay);
      }
    },

    removeNotification: (id) => {
      dispatch({ type: actionTypes.REMOVE_NOTIFICATION, payload: id });
    },

    updatePreferences: (preferences) => {
      dispatch({ type: actionTypes.UPDATE_PREFERENCES, payload: preferences });
    },

    setCache: (key, data) => {
      dispatch({ type: actionTypes.SET_CACHE, payload: { key, data } });
    },

    getCache: (key, maxAge = 300000) => { // 5 minutes default
      const cached = state.cache[key];
      if (cached && Date.now() - cached.timestamp < maxAge) {
        return cached.data;
      }
      return null;
    },

    clearCache: () => {
      dispatch({ type: actionTypes.CLEAR_CACHE });
    },

    addError: (error) => {
      dispatch({ type: actionTypes.ADD_ERROR, payload: error });
    },

    clearErrors: () => {
      dispatch({ type: actionTypes.CLEAR_ERRORS });
    },

    resetState: () => {
      dispatch({ type: actionTypes.RESET_STATE });
    }
  };

  const value = {
    ...state,
    ...actions,
    user: userProfile,
    isAuthenticated
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

// Hook to use the context
export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

export default AppContext;
