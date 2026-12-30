import { configureStore } from '@reduxjs/toolkit';
import hotelReducer from './hotelSlice.js';

const store = configureStore({
  reducer: {
    hotels: hotelReducer,
  },
});

export default store;
