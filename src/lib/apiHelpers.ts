import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    // Get token from localStorage
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      const activeClient = localStorage.getItem('activeClient');

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      // Add clientId to params if available and not a client-specific endpoint
      if (activeClient && !config.url?.includes('/clients/')) {
        try {
          const client = JSON.parse(activeClient);
          config.params = { ...config.params, clientId: client.id };
        } catch (error) {
          console.error('Failed to parse active client:', error);
        }
      }
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Unauthorized - clear tokens and redirect to login
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        localStorage.removeItem('activeClient');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
