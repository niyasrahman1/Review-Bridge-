import axios from 'axios';

const baseURL =
  window.location.hostname === 'localhost'
    ? '/api'
    : 'https://review-bridge.onrender.com/api';

const api = axios.create({
  baseURL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('rb_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
