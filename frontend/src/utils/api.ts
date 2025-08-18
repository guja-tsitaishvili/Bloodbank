import axios, { type AxiosInstance, type InternalAxiosRequestConfig } from 'axios';

const api: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
});

// Attach auth headers from localStorage on every request
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  try {
    const raw = localStorage.getItem('auth_state');
    const auth = raw ? JSON.parse(raw) : null;
    const token: string | undefined = auth?.token ?? undefined;
    const role: string | undefined = auth?.roles?.[0] ?? undefined;

    if (token) config.headers['Authorization'] = `Bearer ${token}`;
    if (role)  config.headers['x-role'] = role; // simple demo header
  } catch {
    // ignore localStorage/JSON errors
  }
  return config;
});

// --- Typed auth payloads/responses ---
export type LoginInput = { email: string; password: string };
export type LoginResponse = {
  token: string;
  user: { id: string; name: string; email?: string; role: string };
};

export type RegisterInput = {
  name: string;
  email: string;
  password: string;
  role?: string;
};
export type RegisterResponse = { ok: boolean; message?: string };

export type ResendResponse = { ok: boolean };
export type VerifyResponse = { ok: boolean; message?: string };

// --- Auth API ---
export const AuthAPI = {
  register(input: RegisterInput) {
    return api.post<RegisterResponse>('/auth/register', input);
  },
  login(input: LoginInput) {
    return api.post<LoginResponse>('/auth/login', input);
  },
  resendVerification(email: string) {
    return api.post<ResendResponse>('/auth/resend-verification', { email });
  },
  verify(token: string) {
    // Backend exposes GET /api/auth/verify?token=...
    return api.get<VerifyResponse>(`/auth/verify`, { params: { token } });
  },
};

// --- Existing fridge helpers (unchanged) ---
export const FridgeAPI = {
  list:   <T = unknown>() => api.get<T>('/fridges'),
  readings: <T = unknown>(id: string | number) => api.get<T>(`/fridges/${id}/readings`),
  addReading: <T = unknown>(id: string | number, payload: unknown) =>
    api.post<T>(`/fridges/${id}/readings`, payload),
  energy: <T = unknown>(id: string | number, year: number, month: number) =>
    api.get<T>(`/fridges/${id}/energy`, { params: { year, month } }),
  status: <T = unknown>(id: string | number) => api.get<T>(`/fridges/${id}/status`),
};
export const RebalAPI = {
  sites:   <T = unknown>() => api.get<T>('/rebal/sites'),
  plan:    <T = unknown>(site?: string) => api.get<T>('/rebal/plan', { params: site ? { site } : {} }),
  active:  <T = unknown>(site?: string) => api.get<T>('/rebal/active', { params: site ? { site } : {} }),
  reserve: <T = unknown>(payload: { sourceSiteId: string; targetSiteId: string; unitIds: string[]; holdMinutes?: number; clientToken?: string; }) =>
              api.post<T>('/rebal/reserve', payload),
  cancel:  <T = unknown>(reservationId: string) =>
              api.post<T>('/rebal/cancel-reservation', { reservationId }),
};
export default api;
