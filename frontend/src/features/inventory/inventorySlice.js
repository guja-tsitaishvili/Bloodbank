import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '@/utils/api.js';

export const fetchBloodUnits = createAsyncThunk('inventory/fetchBlood', async (q) => {
  const { data } = await api.get('/blood-units', { params: q });
  return data;
});

export const fetchOrgans = createAsyncThunk('inventory/fetchOrgans', async (q) => {
  const { data } = await api.get('/organs', { params: q });
  return data;
});

const slice = createSlice({
  name: 'inventory',
  initialState: { blood: [], organs: [], status: 'idle' },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchBloodUnits.pending, (s)=>{s.status='loading';})
     .addCase(fetchBloodUnits.fulfilled, (s,a)=>{s.status='succeeded'; s.blood=a.payload;})
     .addCase(fetchOrgans.fulfilled, (s,a)=>{s.organs=a.payload;});
  }
});

export default slice.reducer;