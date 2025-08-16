import axios, { type AxiosInstance, type InternalAxiosRequestConfig } from 'axios';

const api: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
});

// Interceptor to include auth on every request
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  try {
    const auth = JSON.parse(localStorage.getItem('auth_state') || 'null');
    const token: string | undefined = auth?.token ?? undefined;
    const role: string | undefined = auth?.roles?.[0] ?? undefined;

    if (token) config.headers['Authorization'] = `Bearer ${token}`;
    if (role)  config.headers['x-role'] = role; // simple demo header
  } catch {
    // ignore localStorage/JSON errors
  }
  return config;
});

// Optional typed helpers (keep if you used them)
export const FridgeAPI = {
  list:   <T = unknown>() => api.get<T>('/fridges'),
  readings: <T = unknown>(id: string | number) => api.get<T>(`/fridges/${id}/readings`),
  addReading: <T = unknown>(id: string | number, payload: unknown) =>
    api.post<T>(`/fridges/${id}/readings`, payload),
  energy: <T = unknown>(id: string | number, year: number, month: number) =>
    api.get<T>(`/fridges/${id}/energy`, { params: { year, month } }),
  status: <T = unknown>(id: string | number) => api.get<T>(`/fridges/${id}/status`),
};

export default api;
