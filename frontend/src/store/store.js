// src/store/store.js
import { configureStore } from '@reduxjs/toolkit';
import donorsReducer    from '@/features/donors/donorsSlice.js';
import requestsReducer  from '@/features/requests/requestsSlice.js';
import inventoryReducer from '@/features/inventory/inventorySlice.js';
import fridgesReducer   from '@/features/fridges/fridgesSlice.js';
import simReducer       from '@/store/simSlice';
import authReducer      from '@/features/auth/authSlice.js';   // <-- add

const store = configureStore({
  reducer: {
    donors:    donorsReducer,
    requests:  requestsReducer,
    inventory: inventoryReducer,
    fridges:   fridgesReducer,
    sim:       simReducer,
    auth:      authReducer,     // <-- add
  },
});

export default store;
