// src/api.js
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api'
});

// Remove hardcoded user header:
// api.defaults.headers.common['x-user-id'] = 'U-1';

// Interceptor to include auth on every request
api.interceptors.request.use((config) => {
  const auth = JSON.parse(localStorage.getItem('auth_state') || 'null');
  const token = auth?.token;
  const role  = auth?.roles?.[0];

  if (token) config.headers['Authorization'] = `Bearer ${token}`;
  if (role)  config.headers['x-role'] = role;      // simple demo; align with your backend later

  return config;
});

export const FridgeAPI = {
  list: () => api.get('/fridges'),
  readings: (id) => api.get(`/fridges/${id}/readings`),
  addReading: (id, payload) => api.post(`/fridges/${id}/readings`, payload),
  energy: (id, year, month) => api.get(`/fridges/${id}/energy`, { params:{ year, month } }),
  status: (id) => api.get(`/fridges/${id}/status`)
};

export default api;
