import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '@/store/store';
import type { Role, ID } from '@/types/domain';
import { AuthAPI } from '@/utils/api';

// --- Async thunks ---
export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async (input: { email: string; password: string }) => {
    const { data } = await AuthAPI.login(input);
    // data: { token, user: { id, name, email, role } }
    return data as { token: string; user: { id: ID; name: string; email: string; role: string } };
  }
);

export const registerUser = createAsyncThunk(
  'auth/registerUser',
  async (input: { name: string; email: string; password: string; role?: string }) => {
    const { data } = await AuthAPI.register(input);
    return data as { ok: boolean; user?: { id: string; email: string; name: string } };
  }
);

export const resendVerification = createAsyncThunk(
  'auth/resendVerification',
  async (email: string) => {
    const { data } = await AuthAPI.resendVerification(email);
    return data as { ok: boolean };
  }
);

type AuthState = {
  user: { id: ID; name: string; email?: string } | null;
  roles: Role[];
  token: string | null;
  status?: 'idle' | 'loading' | 'succeeded' | 'failed';
  error?: string | null;
};

const LS_KEY = 'auth_state';

function load(): AuthState | null {
  try { return JSON.parse(localStorage.getItem(LS_KEY) || 'null'); } catch { return null; }
}
function save(state: AuthState) {
  try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch {}
}

const initial: AuthState = load() || {
  user: null,
  roles: [],
  token: null,
  status: 'idle',
  error: null,
};

const auth = createSlice({
  name: 'auth',
  initialState: initial,
  reducers: {
    loginAsRole(state, { payload }: PayloadAction<Role>) {
      const role = payload;
      state.user  = { id: role.toUpperCase(), name: role === 'admin' ? 'Admin' : role === 'doctor' ? 'Dr. Demo' : 'User' };
      state.roles = [role];
      state.token = 'demo-token-' + role;
      save(state);
    },
    loginSuccess(state, { payload }: PayloadAction<{ user: any; roles?: Role[]; token?: string }>) {
      state.user  = payload.user;
      state.roles = (payload.roles as Role[]) || (payload.user?.roles || [payload.user?.role || 'user']);
      state.token = payload.token || null;
      save(state);
    },
    logout(state) {
      state.user = null; state.roles = []; state.token = null;
      save(state);
    },
  },
  extraReducers: (b) => {
    b.addCase(loginUser.pending, (s)=>{ s.status='loading'; s.error=null; });
    b.addCase(loginUser.fulfilled, (s, a)=> {
      s.status='succeeded';
      const { token, user } = a.payload;
      s.user = { id: user.id, name: user.name, email: user.email };
      s.roles = [ (user as any).role || 'user' ];
      s.token = token;
      save(s);
    });
    b.addCase(loginUser.rejected, (s, a)=>{ s.status='failed'; s.error = a.error?.message || 'Login failed'; });

    b.addCase(registerUser.pending, (s)=>{ s.status='loading'; s.error=null; });
    b.addCase(registerUser.fulfilled, (s)=>{ s.status='succeeded'; });
    b.addCase(registerUser.rejected, (s, a)=>{ s.status='failed'; s.error = a.error?.message || 'Register failed'; });

    b.addCase(resendVerification.pending, (s)=>{ s.status='loading'; s.error=null; });
    b.addCase(resendVerification.fulfilled, (s)=>{ s.status='succeeded'; });
    b.addCase(resendVerification.rejected, (s, a)=>{ s.status='failed'; s.error = a.error?.message || 'Resend failed'; });
  }
});

export const { loginAsRole, loginSuccess, logout } = auth.actions;
export const selectAuth  = (s: RootState) => s.auth;
export const selectRoles = (s: RootState) => s.auth.roles;
export const hasAnyRole  = (s: RootState, list: Role[]) => s.auth.roles.some((r: Role) => list.includes(r));

export default auth.reducer;
