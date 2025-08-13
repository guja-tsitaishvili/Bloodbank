import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api.js';

export const fetchDonors = createAsyncThunk('donors/fetch', async () => {
  const { data } = await api.get('/donors');
  return data;
});

const donorsSlice = createSlice({
  name: 'donors',
  initialState: { items: [], status: 'idle' },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchDonors.pending, (s)=>{s.status='loading';})
     .addCase(fetchDonors.fulfilled, (s,a)=>{s.status='succeeded'; s.items=a.payload;})
     .addCase(fetchDonors.rejected, (s)=>{s.status='failed';});
  }
});

export default donorsSlice.reducer;