import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api.js';

export const fetchRequests = createAsyncThunk('requests/fetch', async () => {
  const { data } = await api.get('/requests');
  return data;
});

export const runMatch = createAsyncThunk('requests/match', async (id) => {
  const res = await api.post(`/requests/${id}/match`);
  console.log('[runMatch] id=', id, 'response=', res.data);
  return { id, matches: res.data.matches };
});
const slice = createSlice({
  name: 'requests',
  initialState: {
    items: [],
    status: 'idle',
    error: null,

    matches: [],
    matchesStatus: 'idle',
    matchesError: null,

    hasFilters: false, // optional: wire this from your UI if you add filters
  },
  reducers: {
    // optional helpers
    clearMatches(state) {
      state.matches = [];
      state.matchesStatus = 'idle';
      state.matchesError = null;
    },
    setHasFilters(state, action) {
      state.hasFilters = !!action.payload;
    }
  },
  extraReducers: (b) => {
    // Requests list
    b.addCase(fetchRequests.pending,   (s)=>{ s.status='loading'; s.error=null; });
    b.addCase(fetchRequests.fulfilled, (s,a)=>{ s.status='succeeded'; s.items=a.payload; });
    b.addCase(fetchRequests.rejected,  (s,a)=>{ s.status='failed'; s.error=a.error?.message || 'Failed to load requests'; });

    // Matches for a request
    b.addCase(runMatch.pending,   (s)=>{ s.matchesStatus='loading'; s.matchesError=null; });
    b.addCase(runMatch.fulfilled, (s,a)=>{ s.matchesStatus='succeeded'; s.matches=a.payload.matches || []; });
    b.addCase(runMatch.rejected,  (s,a)=>{ s.matchesStatus='failed'; s.matchesError=a.error?.message || 'Failed to load matches'; });
  }
});

export const { clearMatches, setHasFilters } = slice.actions;

// Selectors
export const selectRequests       = (state) => state.requests.items;
export const selectRequestsStatus = (state) => state.requests.status;
export const selectRequestsError  = (state) => state.requests.error;

export const selectMatches        = (state) => state.requests.matches;
export const selectMatchesStatus  = (state) => state.requests.matchesStatus;
export const selectMatchesError   = (state) => state.requests.matchesError;
export const selectHasFilters     = (state) => state.requests.hasFilters;

export default slice.reducer;
