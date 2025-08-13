import { createSlice } from '@reduxjs/toolkit';

const sim = createSlice({
  name: 'sim',
  initialState: {
    delayMs: 0,       // e.g. 1500
    failCode: null,   // e.g. 500, 401, 403
    empty: false,     // true -> force empty results
    rateAfter: null,  // seconds for 429 Retry-After
    flaky: 0,         // 0..1 probability of 503
    timeout: false,   // true -> hang request (client timeout)
    offline: false    // true -> skip calls (simulate offline)
  },
  reducers: {
    setDelay:      (s,a)=>{ s.delayMs   = +a.payload || 0; },
    setFail:       (s,a)=>{ s.failCode  = a.payload ?? null; },
    setEmpty:      (s,a)=>{ s.empty     = !!a.payload; },
    setRateAfter:  (s,a)=>{ s.rateAfter = a.payload ?? null; },
    setFlaky:      (s,a)=>{ s.flaky     = +a.payload || 0; },
    setTimeoutSim: (s,a)=>{ s.timeout   = !!a.payload; },
    setOffline:    (s,a)=>{ s.offline   = !!a.payload; },
  }
});

export const {
  setDelay, setFail, setEmpty, setRateAfter, setFlaky, setTimeoutSim, setOffline
} = sim.actions;

export const selectSim = (state) => state.sim;
export default sim.reducer;
