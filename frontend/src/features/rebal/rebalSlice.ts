import { createSlice, createAsyncThunk, nanoid, PayloadAction } from '@reduxjs/toolkit';
import { RebalAPI } from '@/utils/api';
import type { RootState } from '@/store/store';

export type Site = { id: string; name: string; city: string };
export type Reservation = {
  id: string;
  source_site_id: string;
  target_site_id: string;
  unit_ids: string[];
  created_at: string;
  expires_at: string;
  state: 'active' | 'cancelled' | 'expired' | 'fulfilled';
  version: number;
  client_token?: string;
};

type Plan = {
  sites: Site[];
  counts: Record<string, Record<string, number>>;
  deficits: Record<string, Array<{ blood_type: string; deficit: number }>>;
  surpluses: Record<string, Array<{ blood_type: string; surplus: number }>>;
  generated_at: string;
};

export const fetchSites = createAsyncThunk<Site[]>(
  'rebal/sites',
  async () => (await RebalAPI.sites<Site[]>()).data
);
export const fetchPlan = createAsyncThunk<Plan, { site?: string } | undefined>(
  'rebal/plan',
  async (q) => (await RebalAPI.plan<Plan>(q?.site)).data
);
export const fetchActive = createAsyncThunk<Reservation[], { site?: string } | undefined>(
  'rebal/active',
  async (q) => (await RebalAPI.active<Reservation[]>(q?.site)).data
);
export const reserve = createAsyncThunk<
  Reservation,
  { sourceSiteId: string; targetSiteId: string; unitIds: string[]; holdMinutes?: number }
>(
  'rebal/reserve',
  async (p) => (await RebalAPI.reserve<Reservation>({ ...p, clientToken: nanoid() })).data
);
export const cancelRes = createAsyncThunk<Reservation, { reservationId: string }>(
  'rebal/cancel',
  async (p) => (await RebalAPI.cancel<Reservation>(p.reservationId)).data
);

type State = {
  sites: Site[];
  plan?: Plan;
  active: Reservation[];
  pickingSite?: string;
  selectedUnitIds: string[];
  status: 'idle' | 'loading' | 'ready' | 'error';
  error?: string;
};

const initial: State = {
  sites: [],
  active: [],
  selectedUnitIds: [],
  status: 'idle',
  error: undefined,
};

const rebal = createSlice({
  name: 'rebal',
  initialState: initial,
  reducers: {
    setPickingSite(s, a: PayloadAction<string | undefined>) {
      s.pickingSite = a.payload;
      s.selectedUnitIds = [];
    },
    toggleUnit(s, a: PayloadAction<string>) {
      const id = a.payload;
      const i = s.selectedUnitIds.indexOf(id);
      if (i >= 0) s.selectedUnitIds.splice(i, 1);
      else s.selectedUnitIds.push(id);
    },
    clearSelection(s) {
      s.selectedUnitIds = [];
    },
  },
  extraReducers: (b) => {
    // Sites
    b.addCase(fetchSites.pending, (s) => {
      s.error = undefined;
    });
    b.addCase(fetchSites.fulfilled, (s, a) => {
      s.sites = a.payload;
    });
    b.addCase(fetchSites.rejected, (s, a) => {
      s.error = a.error.message || 'Failed to load sites';
    });

    // Plan
    b.addCase(fetchPlan.pending, (s) => {
      s.status = 'loading';
      s.error = undefined;
    });
    b.addCase(fetchPlan.fulfilled, (s, a) => {
      s.plan = a.payload;
      s.status = 'ready';
    });
    b.addCase(fetchPlan.rejected, (s, a) => {
      s.status = 'error';
      s.error = a.error.message || 'Failed to load plan';
    });

    // Active reservations
    b.addCase(fetchActive.pending, (s) => {
      // don't flip overall status; just clear any previous error
      s.error = undefined;
    });
    b.addCase(fetchActive.fulfilled, (s, a) => {
      s.active = a.payload;
    });
    b.addCase(fetchActive.rejected, (s, a) => {
      s.error = a.error.message || 'Failed to load active reservations';
    });

    // Mutations
    b.addCase(reserve.fulfilled, (s, a) => {
      s.active.push(a.payload);
      s.selectedUnitIds = [];
    });
    b.addCase(cancelRes.fulfilled, (s, a) => {
      s.active = s.active.map((r) => (r.id === a.payload.id ? a.payload : r));
    });
  },
});

// actions
export const { setPickingSite, toggleUnit, clearSelection } = rebal.actions;

// typed selectors
export const selectSites       = (s: RootState) => s.rebal.sites;
export const selectPlan        = (s: RootState) => s.rebal.plan;
export const selectActive      = (s: RootState) => s.rebal.active;
export const selectPickingSite = (s: RootState) => s.rebal.pickingSite;
export const selectSelectedIds = (s: RootState) => s.rebal.selectedUnitIds;
export const selectStatus      = (s: RootState) => s.rebal.status;
export const selectError       = (s: RootState) => s.rebal.error;

export default rebal.reducer;
