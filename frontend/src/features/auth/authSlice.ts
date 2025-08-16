import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Role, ID } from '@/types/domain';
import type { RootState } from '@/store/store';

const LS_KEY = 'auth_state';

export interface AuthUser {
  id: ID;
  name: string;
}

export interface AuthState {
  user: AuthUser | null;
  roles: Role[];
  token: string | null;
}

function load(): AuthState | null {
  try { return JSON.parse(localStorage.getItem(LS_KEY) || 'null'); }
  catch { return null; }
}
function save(state: AuthState) {
  try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch {}
}

const initial: AuthState = load() || {
  user: null,
  roles: [],
  token: null,
};

const auth = createSlice({
  name: 'auth',
  initialState: initial,
  reducers: {
    // payload: 'admin' | 'doctor' | 'user'
    loginAsRole(state, { payload }: PayloadAction<Role>) {
      const role = payload;
      state.user  = {
        id: String(role).toUpperCase(),
        name: role === 'admin' ? 'Admin' : role === 'doctor' ? 'Dr. Demo' : 'User'
      };
      state.roles = [role];
      state.token = 'demo-token-' + role;
      save(state);
    },
    // payload: { user: {id,name}, roles?: Role[], token?: string }
    loginSuccess(state, { payload }: PayloadAction<{ user: AuthUser; roles?: Role[]; token?: string }>) {
      state.user  = payload.user;
      state.roles = payload.roles ?? [];
      state.token = payload.token ?? null;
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

export const selectAuth  = (s: RootState) => s.auth;
export const selectRoles = (s: RootState) => s.auth.roles;
export const hasAnyRole = (s: RootState, list: Role[]) =>
  s.auth.roles.some((r: Role) => list.includes(r));


export default auth.reducer;
