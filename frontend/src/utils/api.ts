// File: src/api.ts
import axios, { AxiosInstance } from 'axios';

const api: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
});

// Interceptor to include auth on every request
api.interceptors.request.use((config) => {
  const auth = JSON.parse(localStorage.getItem('auth_state') || 'null');
  const token: string | undefined = auth?.token;
  const role: string | undefined = auth?.roles?.[0];

  if (token) (config.headers as any)['Authorization'] = `Bearer ${token}`;
  if (role) (config.headers as any)['x-role'] = role; // simple demo; align with your backend later

  return config;
});

export const FridgeAPI = {
  list: () => api.get('/fridges'),
  readings: (id: string | number) => api.get(`/fridges/${id}/readings`),
  addReading: (id: string | number, payload: unknown) => api.post(`/fridges/${id}/readings`, payload),
  energy: (id: string | number, year: number, month: number) =>
    api.get(`/fridges/${id}/energy`, { params: { year, month } }),
  status: (id: string | number) => api.get(`/fridges/${id}/status`),
};

export default api;
