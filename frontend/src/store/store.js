// src/store/store.js
import { configureStore } from '@reduxjs/toolkit';
import donorsReducer    from '@/features/donors/donorsSlice.js';
import requestsReducer  from '@/features/requests/requestsSlice.js';
import inventoryReducer from '@/features/inventory/inventorySlice.js';
import fridgesReducer   from '@/features/fridges/fridgesSlice.js';
import simReducer       from '@/store/simSlice'; // if you’re using sim

const store = configureStore({
  reducer: {
    donors:    donorsReducer,
    requests:  requestsReducer,
    inventory: inventoryReducer,
    fridges:   fridgesReducer,
    sim:       simReducer,   // remove this line if you don’t want sim
  },
});

export default store;
