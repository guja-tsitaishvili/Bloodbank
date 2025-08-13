import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api'
});
api.defaults.headers.common['x-user-id'] = 'U-1'; // 'U-1' = admin, 'U-2' = nurse, etc.
export const FridgeAPI = {
  list: () => api.get('/fridges'),
  readings: (id) => api.get(`/fridges/${id}/readings`),
  addReading: (id, payload) => api.post(`/fridges/${id}/readings`, payload),
  energy: (id, year, month) => api.get(`/fridges/${id}/energy`, { params:{ year, month } }),
  status: (id) => api.get(`/fridges/${id}/status`)
};


export default api;
// this serves as teh interface between your react frontend and backend API.

