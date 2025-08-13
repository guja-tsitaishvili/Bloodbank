import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api.js';

export const fetchRequests = createAsyncThunk('requests/fetch', async () => {
  const { data } = await api.get('/requests');
  return data;
});

export const runMatch = createAsyncThunk('requests/match', async (id) => {
  const { data } = await api.post(`/requests/${id}/match`);
  return { id, matches: data };
});

const slice = createSlice({
  name: 'requests',
  initialState: { items: [], matches: [], status: 'idle' },
  reducers: {},
  extraReducers: (b)=>{
    b.addCase(fetchRequests.pending, (s)=>{s.status='loading';})
     .addCase(fetchRequests.fulfilled, (s,a)=>{s.status='succeeded'; s.items=a.payload;})
     .addCase(runMatch.fulfilled, (s,a)=>{s.matches=a.payload.matches;});
  }
});

export default slice.reducer;