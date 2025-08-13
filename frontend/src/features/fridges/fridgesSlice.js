import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '@/utils/api.js';

export const fetchFridges = createAsyncThunk('fridges/fetch', async () => {
  const { data } = await api.get('/fridges');
  return data; // [{ id, name, capacity_units, used, utilization, daily_cost, monthly_cost, temperature_c, temp_ok, ... }]
});

const slice = createSlice({
  name: 'fridges',
  initialState: { items: [], status: 'idle' },
  reducers: {},
  extraReducers: b => {
    b.addCase(fetchFridges.pending, s => { s.status = 'loading'; })
     .addCase(fetchFridges.fulfilled, (s, a) => { s.status = 'succeeded'; s.items = a.payload; })
     .addCase(fetchFridges.rejected, s => { s.status = 'failed'; });
  }
});

export default slice.reducer;