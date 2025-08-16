import type { ApiError, SimFlags, User } from './domain';

// Status helper used by slices
export type SliceStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

// Generic async state wrapper (use in slices if useful)
export interface AsyncState<T> {
  data: T;
  status: SliceStatus;
  error: ApiError | null;
}

// ---- Minimal slice shapes (safe placeholders; refine in Portion 2) ----------
export interface AuthState {
  user: User | null;
  token?: string | null;
  status: SliceStatus;
  error: ApiError | null;
}

export interface SimState extends SimFlags {}

// You can refine these once we convert each slice in Portion 2
export interface DonorsState { donors?: unknown; status?: SliceStatus; error?: ApiError | null; }
export interface FridgesState { fridges?: unknown; status?: SliceStatus; error?: ApiError | null; }
export interface InventoryState { blood?: unknown; organs?: unknown; status?: SliceStatus; error?: ApiError | null; }
export interface RequestsState { requests?: unknown; matches?: unknown; status?: SliceStatus; error?: ApiError | null; }

// ---- Temporary RootState (will be replaced in Portion 2 by ReturnType<typeof store.getState>)
export interface RootState {
  auth: AuthState;
  sim: SimState;
  donors: DonorsState;
  fridges: FridgesState;
  inventory: InventoryState;
  requests: RequestsState;
}

// Placeholder dispatch type; will be replaced in Portion 2
export type AppDispatch = (...args: any[]) => any;
