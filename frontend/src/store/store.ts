import { configureStore } from '@reduxjs/toolkit';

// Import newly-typed slices
import donors    from '@/features/donors/donorsSlice';
import requests  from '@/features/requests/requestsSlice';
import inventory from '@/features/inventory/inventorySlice';
import fridges   from '@/features/fridges/fridgesSlice';
import sim       from '@/store/simSlice';
import auth      from '@/features/auth/authSlice';

export const store = configureStore({
  reducer: {
    donors,
    requests,
    inventory,
    fridges,
    sim,
    auth,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;
