/**
 * API Integration Hooks with User Context
 */

import { useState, useEffect } from 'react';
import { useSecureAuth } from './useSecureAuth';
import apiService from '../services/apiService';
import { showError } from '../utils/toast';

// Generic API hook
export const useApi = (endpoint, options = {}) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { user } = useSecureAuth();

  const execute = async (customEndpoint = endpoint, customOptions = {}) => {
    if (!user?.access_token) {
      setError('No access token available');
      return null;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await apiService.request(customEndpoint, {
        headers: {
          Authorization: `Bearer ${user.access_token}`,
          ...customOptions.headers,
        },
        ...customOptions,
      });

      setData(response);
      return response;
    } catch (err) {
      setError(err.message);
      showError(`API Error: ${err.message}`);
      return null;
    } finally {
      setLoading(false);
    }
  };

  // Auto-execute on mount if autoFetch is true
  useEffect(() => {
    if (options.autoFetch && user?.access_token) {
      execute();
    }
  }, [user?.access_token, options.autoFetch]);

  return { data, loading, error, execute };
};

// GET request hook
export const useGet = (endpoint, autoFetch = true) => {
  return useApi(endpoint, { 
    method: 'GET',
    autoFetch 
  });
};

// POST request hook
export const usePost = (endpoint) => {
  const { user } = useSecureAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const post = async (data) => {
    if (!user?.access_token) {
      const error = 'No access token available';
      setError(error);
      showError(error);
      return null;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await apiService.post(endpoint, data, user.access_token);
      return response;
    } catch (err) {
      setError(err.message);
      showError(`API Error: ${err.message}`);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { post, loading, error };
};

// PUT request hook
export const usePut = (endpoint) => {
  const { user } = useSecureAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const put = async (data) => {
    if (!user?.access_token) {
      const error = 'No access token available';
      setError(error);
      showError(error);
      return null;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await apiService.put(endpoint, data, user.access_token);
      return response;
    } catch (err) {
      setError(err.message);
      showError(`API Error: ${err.message}`);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { put, loading, error };
};

// DELETE request hook
export const useDelete = (endpoint) => {
  const { user } = useSecureAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const deleteRequest = async () => {
    if (!user?.access_token) {
      const error = 'No access token available';
      setError(error);
      showError(error);
      return null;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await apiService.delete(endpoint, user.access_token);
      return response;
    } catch (err) {
      setError(err.message);
      showError(`API Error: ${err.message}`);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { delete: deleteRequest, loading, error };
};

// Hook for paginated data
export const usePaginatedApi = (endpoint, pageSize = 10) => {
  const [data, setData] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { user } = useSecureAuth();

  const fetchPage = async (pageNumber = page) => {
    if (!user?.access_token) {
      setError('No access token available');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await apiService.get(
        `${endpoint}?page=${pageNumber}&limit=${pageSize}`,
        user.access_token
      );

      setData(response.data || []);
      setTotalPages(response.totalPages || 0);
      setPage(pageNumber);
    } catch (err) {
      setError(err.message);
      showError(`API Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.access_token) {
      fetchPage(1);
    }
  }, [user?.access_token]);

  const nextPage = () => {
    if (page < totalPages) {
      fetchPage(page + 1);
    }
  };

  const prevPage = () => {
    if (page > 1) {
      fetchPage(page - 1);
    }
  };

  const goToPage = (pageNumber) => {
    if (pageNumber >= 1 && pageNumber <= totalPages) {
      fetchPage(pageNumber);
    }
  };

  return {
    data,
    page,
    totalPages,
    loading,
    error,
    nextPage,
    prevPage,
    goToPage,
    refresh: () => fetchPage(page)
  };
};
