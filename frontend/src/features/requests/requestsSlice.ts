import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import api from '@/utils/api';
import type { RootState } from '@/store/store';
import type { ID, Request, Match } from '@/types/domain';

type Status = 'idle' | 'loading' | 'succeeded' | 'failed';

export const fetchRequests = createAsyncThunk<Request[]>(
  'requests/fetch',
  async () => {
    const { data } = await api.get<Request[]>('/requests');
    return data;
  }
);

export const runMatch = createAsyncThunk<{ id: ID; matches: Match[] }, ID>(
  'requests/match',
  async (id) => {
    const res = await api.post(`/requests/${id}/match`);
    // response can be either an array or { matches: [...] }
    const matches: Match[] = Array.isArray(res.data)
      ? (res.data as Match[])
      : (res.data?.matches ?? []);
    return { id, matches };
  }
);

interface RequestsState {
  items: Request[];
  status: Status;
  error: string | null;

  matches: Match[];
  matchesStatus: Status;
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
    },
  },
  extraReducers: (b) => {
    // Requests list
    b.addCase(fetchRequests.pending, (s) => {
      s.status = 'loading';
      s.error = null;
    });
    b.addCase(fetchRequests.fulfilled, (s, a: PayloadAction<Request[]>) => {
      s.status = 'succeeded';
      s.items = a.payload;
    });
    b.addCase(fetchRequests.rejected, (s, a) => {
      s.status = 'failed';
      s.error = a.error?.message || 'Failed to load requests';
    });

    // Matches
    b.addCase(runMatch.pending, (s) => {
      s.matchesStatus = 'loading';
      s.matchesError = null;
    });
    b.addCase(runMatch.fulfilled, (s, a: PayloadAction<{ id: ID; matches: Match[] }>) => {
      s.matchesStatus = 'succeeded';
      s.matches = a.payload.matches || [];
    });
    b.addCase(runMatch.rejected, (s, a) => {
      s.matchesStatus = 'failed';
      s.matchesError = a.error?.message || 'Failed to load matches';
    });
  },
});

export const { clearMatches, setHasFilters } = slice.actions;

// Selectors
export const selectRequests       = (state: RootState) => state.requests.items;
export const selectRequestsStatus = (state: RootState) => state.requests.status;
export const selectRequestsError  = (state: RootState) => state.requests.error;

export const selectMatches        = (state: RootState) => state.requests.matches;
export const selectMatchesStatus  = (state: RootState) => state.requests.matchesStatus;
export const selectMatchesError   = (state: RootState) => state.requests.matchesError;
export const selectHasFilters     = (state: RootState) => state.requests.hasFilters;

export default slice.reducer;
