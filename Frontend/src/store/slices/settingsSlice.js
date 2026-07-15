import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import settingsService from '../../services/settingsService';

// Fetch the active image provider + the list of available providers.
export const fetchImageProvider = createAsyncThunk(
  'settings/fetchImageProvider',
  async (_, { rejectWithValue }) => {
    try {
      const res = await settingsService.getImageProvider();
      return res.data.data; // { activeProvider, providers: [{ key, label, configured }] }
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

// Update the active image provider.
export const updateImageProvider = createAsyncThunk(
  'settings/updateImageProvider',
  async (activeProvider, { rejectWithValue }) => {
    try {
      const res = await settingsService.updateImageProvider(activeProvider);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

const initialState = {
  imageProvider: {
    activeProvider: null,
    providers: [],
  },
  imageProviderStatus: 'idle',
  error: null,
};

export const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchImageProvider.pending, (state) => {
        state.imageProviderStatus = 'loading';
      })
      .addCase(fetchImageProvider.fulfilled, (state, action) => {
        state.imageProviderStatus = 'succeeded';
        state.imageProvider = action.payload;
      })
      .addCase(fetchImageProvider.rejected, (state, action) => {
        state.imageProviderStatus = 'failed';
        state.error = action.payload;
      })
      .addCase(updateImageProvider.fulfilled, (state, action) => {
        state.imageProvider = action.payload;
      });
  },
});

export default settingsSlice.reducer;
