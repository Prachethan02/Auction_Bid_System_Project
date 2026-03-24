import axios from 'axios';
import { refreshToken as refreshTokenApi } from './auth';

const baseURL = import.meta.env.VITE_API_BASE_URL || '/api';

const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('bidsmart_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = localStorage.getItem('bidsmart_refresh_token');
        if (refreshToken) {
          const data = await refreshTokenApi(refreshToken);
          localStorage.setItem('bidsmart_token', data.token);
          localStorage.setItem('bidsmart_refresh_token', data.refreshToken);
          originalRequest.headers.Authorization = `Bearer ${data.token}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        localStorage.removeItem('bidsmart_token');
        localStorage.removeItem('bidsmart_refresh_token');
        window.location.href = '/';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
