import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import hotelApi, { extractErrorMessage } from '../api/hotelApi.js';

export const fetchHotels = createAsyncThunk(
  'hotels/fetchHotels',
  async ({ title = '', minPrice = '', maxPrice = '', offset = 0, limit = 5 } = {}, { rejectWithValue }) => {
    try {
      const params = { offset, limit };
      if (title.trim() !== '') params.title = title.trim();
      if (String(minPrice).trim() !== '') params.minPrice = String(minPrice).trim();
      if (String(maxPrice).trim() !== '') params.maxPrice = String(maxPrice).trim();

      const response = await hotelApi.get('/', { params });
      return response.data;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Failed to load hotels.'));
    }
  }
);

export const fetchHotelById = createAsyncThunk(
  'hotels/fetchHotelById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await hotelApi.get(`/${id}`);
      return response.data.data;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Failed to load hotel details.'));
    }
  }
);

export const createHotel = createAsyncThunk(
  'hotels/createHotel',
  async (formData, { rejectWithValue }) => {
    try {
      const response = await hotelApi.post('/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data.data;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Failed to create hotel.'));
    }
  }
);

export const editHotel = createAsyncThunk(
  'hotels/editHotel',
  async ({ id, formData }, { rejectWithValue }) => {
    try {
      const response = await hotelApi.put(`/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data.data;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Failed to update hotel.'));
    }
  }
);

export const removeHotel = createAsyncThunk(
  'hotels/removeHotel',
  async (id, { rejectWithValue }) => {
    try {
      const response = await hotelApi.delete(`/${id}`);
      return response.data;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Failed to delete hotel.'));
    }
  }
);

const initialState = {
  items: [],
  total: 0,
  offset: 0,
  limit: 5,
  loading: false,
  error: '',
  selectedHotel: null,
  detailLoading: false,
  detailError: '',
  saving: false,
  deletingId: null,
};

const hotelSlice = createSlice({
  name: 'hotels',
  initialState,
  reducers: {
    clearSelectedHotel: (state) => {
      state.selectedHotel = null;
      state.detailError = '';
      state.detailLoading = false;
    },
    clearListError: (state) => {
      state.error = '';
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch list
      .addCase(fetchHotels.pending, (state) => {
        state.loading = true;
        state.error = '';
      })
      .addCase(fetchHotels.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.data;
        state.total = action.payload.total;
        state.offset = action.payload.offset;
        state.limit = action.payload.limit;
      })
      .addCase(fetchHotels.rejected, (state, action) => {
        state.loading = false;
        state.items = [];
        state.total = 0;
        state.error = action.payload || 'Failed to load hotels.';
      })

      // Fetch single hotel
      .addCase(fetchHotelById.pending, (state) => {
        state.detailLoading = true;
        state.detailError = '';
        state.selectedHotel = null;
      })
      .addCase(fetchHotelById.fulfilled, (state, action) => {
        state.detailLoading = false;
        state.selectedHotel = action.payload;
      })
      .addCase(fetchHotelById.rejected, (state, action) => {
        state.detailLoading = false;
        state.selectedHotel = null;
        state.detailError = action.payload || 'Failed to load hotel details.';
      })

      // Create hotel
      .addCase(createHotel.pending, (state) => {
        state.saving = true;
      })
      .addCase(createHotel.fulfilled, (state) => {
        state.saving = false;
      })
      .addCase(createHotel.rejected, (state) => {
        state.saving = false;
      })

      // Edit hotel
      .addCase(editHotel.pending, (state) => {
        state.saving = true;
      })
      .addCase(editHotel.fulfilled, (state, action) => {
        state.saving = false;
        state.selectedHotel = action.payload;
      })
      .addCase(editHotel.rejected, (state) => {
        state.saving = false;
      })

      // Delete hotel
      .addCase(removeHotel.pending, (state, action) => {
        state.deletingId = action.meta.arg;
      })
      .addCase(removeHotel.fulfilled, (state) => {
        state.deletingId = null;
      })
      .addCase(removeHotel.rejected, (state) => {
        state.deletingId = null;
      });
  },
});

export const { clearSelectedHotel, clearListError } = hotelSlice.actions;

export const selectHotelsState = (state) => state.hotels;

export default hotelSlice.reducer;
