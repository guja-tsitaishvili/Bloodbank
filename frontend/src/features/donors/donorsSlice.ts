import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '@/utils/api';
import type { Donor } from '@/types/domain';
import type { RootState } from '@/store/store';

export type SliceStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

export const fetchDonors = createAsyncThunk<Donor[]>('donors/fetch', async () => {
  const { data } = await api.get<Donor[]>('/donors');
  return data;
});

interface DonorsState {
  items: Donor[];
  status: SliceStatus;
  error: string | null;
}

const initialState: DonorsState = { items: [], status: 'idle', error: null };

const donorsSlice = createSlice({
  name: 'donors',
  initialState,
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchDonors.pending,   (s)=>{ s.status='loading'; s.error=null; });
    b.addCase(fetchDonors.fulfilled, (s,a)=>{ s.status='succeeded'; s.items=a.payload; });
    b.addCase(fetchDonors.rejected,  (s,a)=>{ s.status='failed'; s.error=a.error.message ?? 'Failed to load donors'; });
  }
});

export const selectDonors = (s: RootState) => s.donors.items;
export default donorsSlice.reducer;
