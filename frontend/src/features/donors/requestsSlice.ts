import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import api from '@/utils/api';
import type { ID, Match, Request } from '@/types/domain';
import type { RootState } from '@/store/store';

export type SliceStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

export const fetchRequests = createAsyncThunk<Request[]>('requests/fetch', async () => {
  const { data } = await api.get<Request[]>('/requests');
  return data;
});

export const runMatch = createAsyncThunk<{ id: ID; matches: Match[] }, ID>(
  'requests/match',
  async (id: ID) => {
    const { data } = await api.post<any>(`/requests/${id}/match`);
    // backend may return either { matches: [...] } or just [...]
    const matches: Match[] = Array.isArray(data) ? data : (data?.matches ?? []);
    return { id, matches };
  }
);

interface RequestsState {
  items: Request[];
  status: SliceStatus;
  error: string | null;

  matches: Match[];
  matchesStatus: SliceStatus;
  matchesError: string | null;

  hasFilters: boolean;
}

const initialState: RequestsState = {
  items: [],
  status: 'idle',
  error: null,

  matches: [],
  matchesStatus: 'idle',
  matchesError: null,

  hasFilters: false,
};

const slice = createSlice({
  name: 'requests',
  initialState,
  reducers: {
    clearMatches(state) {
      state.matches = [];
      state.matchesStatus = 'idle';
      state.matchesError = null;
    },
    setHasFilters(state, action: PayloadAction<boolean>) {
      state.hasFilters = !!action.payload;
    }
  },
  extraReducers: (b)=> {
    b.addCase(fetchRequests.pending,   (s)=>{ s.status='loading'; s.error=null; });
    b.addCase(fetchRequests.fulfilled, (s,a)=>{ s.status='succeeded'; s.items=a.payload; });
    b.addCase(fetchRequests.rejected,  (s,a)=>{ s.status='failed'; s.error=a.error?.message || 'Failed to load requests'; });

    b.addCase(runMatch.pending,   (s)=>{ s.matchesStatus='loading'; s.matchesError=null; });
    b.addCase(runMatch.fulfilled, (s,a)=>{ s.matchesStatus='succeeded'; s.matches=a.payload.matches || []; });
    b.addCase(runMatch.rejected,  (s,a)=>{ s.matchesStatus='failed'; s.matchesError=a.error?.message || 'Failed to load matches'; });
  }
});

export const { clearMatches, setHasFilters } = slice.actions;

// Selectors
export const selectRequests       = (s: RootState) => s.requests.items;
export const selectRequestsStatus = (s: RootState) => s.requests.status;
export const selectRequestsError  = (s: RootState) => s.requests.error;

export const selectMatches        = (s: RootState) => s.requests.matches;
export const selectMatchesStatus  = (s: RootState) => s.requests.matchesStatus;
export const selectMatchesError   = (s: RootState) => s.requests.matchesError;
export const selectHasFilters     = (s: RootState) => s.requests.hasFilters;

export default slice.reducer;
