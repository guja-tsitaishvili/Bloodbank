// File: src/store/store.ts
import { configureStore } from '@reduxjs/toolkit';
import donorsReducer from '@/features/donors/donorsSlice';
import requestsReducer from '@/features/requests/requestsSlice';
import inventoryReducer from '@/features/inventory/inventorySlice';
import fridgesReducer from '@/features/fridges/fridgesSlice';
import simReducer from '@/store/simSlice';
import authReducer from '@/features/auth/authSlice';

const store = configureStore({
  reducer: {
    donors: donorsReducer,
    requests: requestsReducer,
    inventory: inventoryReducer,
    fridges: fridgesReducer,
    sim: simReducer,
    auth: authReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export default store;
