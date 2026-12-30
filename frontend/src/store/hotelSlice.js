import { createSlice } from '@reduxjs/toolkit';
import sampleHotels from '../data/sampleHotels.js';

const initialState = {
  items: sampleHotels,
  nextId: sampleHotels.length > 0 ? Math.max(...sampleHotels.map((h) => h.id)) + 1 : 1,
};

const hotelSlice = createSlice({
  name: 'hotels',
  initialState,
  reducers: {
    addHotel: (state, action) => {
      const newHotel = {
        ...action.payload,
        id: state.nextId,
      };
      // Put newest hotel first to match the backend API order
      state.items.unshift(newHotel);
      state.nextId += 1;
    },
    updateHotel: (state, action) => {
      const updated = action.payload;
      const index = state.items.findIndex((hotel) => String(hotel.id) === String(updated.id));
      if (index !== -1) {
        state.items[index] = {
          ...state.items[index],
          ...updated,
          image: updated.image || state.items[index].image,
        };
      }
    },
    deleteHotel: (state, action) => {
      const idToDelete = action.payload;
      state.items = state.items.filter((hotel) => String(hotel.id) !== String(idToDelete));
    },
  },
});

export const { addHotel, updateHotel, deleteHotel } = hotelSlice.actions;

export const selectAllHotels = (state) => state.hotels.items;
export const selectHotelById = (state, id) =>
  state.hotels.items.find((hotel) => String(hotel.id) === String(id));

export default hotelSlice.reducer;
