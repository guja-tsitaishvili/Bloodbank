import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '@/utils/api';
import type { BloodUnit, Organ } from '@/types/domain';
import type { RootState } from '@/store/store';

export type SliceStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

export const fetchBloodUnits = createAsyncThunk<BloodUnit[], Record<string, unknown> | undefined>(
  'inventory/fetchBlood',
  async (q) => {
    const { data } = await api.get<BloodUnit[]>('/blood-units', { params: q });
    return data;
  }
);

export const fetchOrgans = createAsyncThunk<Organ[], Record<string, unknown> | undefined>(
  'inventory/fetchOrgans',
  async (q) => {
    const { data } = await api.get<Organ[]>('/organs', { params: q });
    return data;
  }
);

interface InventoryState {
  blood: BloodUnit[];
  organs: Organ[];
  status: SliceStatus;
  error: string | null;
}

const initialState: InventoryState = {
  blood: [],
  organs: [],
  status: 'idle',
  error: null,
};

const slice = createSlice({
  name: 'inventory',
  initialState,
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchBloodUnits.pending,   (s)=>{ s.status='loading'; s.error=null; });
    b.addCase(fetchBloodUnits.fulfilled, (s,a)=>{ s.status='succeeded'; s.blood=a.payload; });
    b.addCase(fetchBloodUnits.rejected,  (s,a)=>{ s.status='failed'; s.error=a.error.message ?? 'Failed to load blood units'; });

    b.addCase(fetchOrgans.fulfilled, (s,a)=>{ s.organs=a.payload; });
  }
});

export const selectBlood  = (s: RootState) => s.inventory.blood;
export const selectOrgans = (s: RootState) => s.inventory.organs;

export default slice.reducer;
