import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import dashboardService from '../../services/dashboardService';

export const fetchDiscussions = createAsyncThunk('dashboard/fetchDiscussions', async (_, { rejectWithValue }) => {
  try {
    const res = await dashboardService.getStats();
    return res.data.data.discussions || [];
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const fetchTopReferrals = createAsyncThunk('dashboard/fetchTopReferrals', async (_, { rejectWithValue }) => {
  try {
    const res = await dashboardService.getStats();
    return res.data.data.topReferrals || [];
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const fetchDashboardOverview = createAsyncThunk('dashboard/fetchDashboardOverview', async (_, { rejectWithValue }) => {
  try {
    const res = await dashboardService.getStats();
    return res.data.data.overview || {};
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

const initialState = {
  discussions: [],
  discussionsStatus: 'idle',
  referrals: [],
  referralsStatus: 'idle',
  overview: {},
  overviewStatus: 'idle',
  error: null
};

export const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDiscussions.pending, (state) => { state.discussionsStatus = 'loading'; })
      .addCase(fetchDiscussions.fulfilled, (state, action) => {
        state.discussionsStatus = 'succeeded';
        state.discussions = action.payload;
      })
      .addCase(fetchDiscussions.rejected, (state, action) => {
        state.discussionsStatus = 'failed';
        state.error = action.payload;
      })
      .addCase(fetchTopReferrals.pending, (state) => { state.referralsStatus = 'loading'; })
      .addCase(fetchTopReferrals.fulfilled, (state, action) => {
        state.referralsStatus = 'succeeded';
        state.referrals = action.payload;
      })
      .addCase(fetchTopReferrals.rejected, (state, action) => {
        state.referralsStatus = 'failed';
        state.error = action.payload;
      })
      .addCase(fetchDashboardOverview.pending, (state) => { state.overviewStatus = 'loading'; })
      .addCase(fetchDashboardOverview.fulfilled, (state, action) => {
        state.overviewStatus = 'succeeded';
        state.overview = action.payload;
      })
      .addCase(fetchDashboardOverview.rejected, (state, action) => {
        state.overviewStatus = 'failed';
        state.error = action.payload;
      });
  }
});

export default dashboardSlice.reducer;
