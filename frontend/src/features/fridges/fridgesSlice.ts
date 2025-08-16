import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import api from '@/utils/api';
import type { RootState } from '@/store/store';
import type { Fridge } from '@/types/domain';

type Status = 'idle' | 'loading' | 'succeeded' | 'failed';

export const fetchFridges = createAsyncThunk<Fridge[]>(
  'fridges/fetch',
  async () => {
    const { data } = await api.get<Fridge[]>('/fridges');
    // [{ id, name, capacity_units, used, utilization, daily_cost, monthly_cost, temperature_c, temp_ok, ... }]
    return data;
  }
);

interface FridgesState {
  items: Fridge[];
  status: Status;
}

const initialState: FridgesState = {
  items: [],
  status: 'idle',
};

const slice = createSlice({
  name: 'fridges',
  initialState,
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchFridges.pending, (s) => { s.status = 'loading'; });
    b.addCase(fetchFridges.fulfilled, (s, a: PayloadAction<Fridge[]>) => {
      s.status = 'succeeded';
      s.items = a.payload;
    });
    b.addCase(fetchFridges.rejected, (s) => { s.status = 'failed'; });
  },
});

export const selectFridges = (s: RootState) => s.fridges.items;
export const selectFridgesStatus = (s: RootState) => s.fridges.status;

export default slice.reducer;
