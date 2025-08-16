import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from './store';

export interface SimState {
  delayMs: number;
  failCode: number | null;
  empty: boolean;
  rateAfter: number | null;
  flaky: number;       // 0..1 probability
  timeout: boolean;
  offline: boolean;
}

const initialState: SimState = {
  delayMs: 0,
  failCode: null,
  empty: false,
  rateAfter: null,
  flaky: 0,
  timeout: false,
  offline: false,
};

const sim = createSlice({
  name: 'sim',
  initialState,
  reducers: {
    setDelay:      (s, a: PayloadAction<number>)           => { s.delayMs   = +a.payload || 0; },
    setFail:       (s, a: PayloadAction<number | null>)    => { s.failCode  = a.payload ?? null; },
    setEmpty:      (s, a: PayloadAction<boolean>)          => { s.empty     = !!a.payload; },
    setRateAfter:  (s, a: PayloadAction<number | null>)    => { s.rateAfter = a.payload ?? null; },
    setFlaky:      (s, a: PayloadAction<number>)           => { s.flaky     = +a.payload || 0; },
    setTimeoutSim: (s, a: PayloadAction<boolean>)          => { s.timeout   = !!a.payload; },
    setOffline:    (s, a: PayloadAction<boolean>)          => { s.offline   = !!a.payload; },
  },
});

export const {
  setDelay, setFail, setEmpty, setRateAfter, setFlaky, setTimeoutSim, setOffline
} = sim.actions;

export const selectSim = (state: RootState) => state.sim;
export default sim.reducer;
