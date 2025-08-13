// src/features/auth/authSlice.js
import { createSlice } from '@reduxjs/toolkit';

const LS_KEY = 'auth_state';

function load() {
  try { return JSON.parse(localStorage.getItem(LS_KEY)) || null; }
  catch { return null; }
}
function save(state) {
  try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch {}
}

const initial = load() || {
  user: null,           // { id, name }
  roles: [],            // ['admin'] | ['doctor'] | ['user']
  token: null,          // demo token or real JWT
};

const auth = createSlice({
  name: 'auth',
  initialState: initial,
  reducers: {
    loginAsRole(state, { payload }) {
      // payload: 'admin' | 'doctor' | 'user'
      const role = payload;
      state.user  = { id: role.toUpperCase(), name: role === 'admin' ? 'Admin' : role === 'doctor' ? 'Dr. Demo' : 'User' };
      state.roles = [role];
      state.token = 'demo-token-' + role;
      save(state);
    },
    loginSuccess(state, { payload }) {
      // payload: { user: {id,name}, roles: [...], token }
      state.user  = payload.user;
      state.roles = payload.roles || [];
      state.token = payload.token || null;
      save(state);
    },
    logout(state) {
      state.user = null;
      state.roles = [];
      state.token = null;
      save(state);
    }
  }
});

export const { loginAsRole, loginSuccess, logout } = auth.actions;
export const selectAuth  = (s) => s.auth;
export const selectRoles = (s) => s.auth.roles;
export const hasAnyRole  = (s, list) => s.auth.roles.some(r => list.includes(r));

export default auth.reducer;
