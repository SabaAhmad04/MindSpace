import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { analyticsAPI } from '../../services/api';

export const fetchDashboard = createAsyncThunk('analytics/dashboard', async (params, { rejectWithValue }) => {
  try {
    const res = await analyticsAPI.getDashboard(params);
    return res.data;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const fetchWeeklyAnalytics = createAsyncThunk('analytics/weekly', async (_, { rejectWithValue }) => {
  try {
    const res = await analyticsAPI.getWeekly();
    return res.data;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const fetchMonthlyAnalytics = createAsyncThunk('analytics/monthly', async (_, { rejectWithValue }) => {
  try {
    const res = await analyticsAPI.getMonthly();
    return res.data;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const fetchEmotionAnalytics = createAsyncThunk('analytics/emotions', async (params, { rejectWithValue }) => {
  try {
    const res = await analyticsAPI.getEmotions(params);
    return res.data;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

const analyticsSlice = createSlice({
  name: 'analytics',
  initialState: {
    dashboard: null,
    weekly: null,
    monthly: null,
    emotions: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearDashboard: (state) => { state.dashboard = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboard.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDashboard.fulfilled, (state, action) => {
        state.loading = false;
        state.dashboard = action.payload;
      })
      .addCase(fetchDashboard.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchWeeklyAnalytics.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchWeeklyAnalytics.fulfilled, (state, action) => {
        state.loading = false;
        state.weekly = action.payload;
      })
      .addCase(fetchMonthlyAnalytics.fulfilled, (state, action) => {
        state.monthly = action.payload;
      })
      .addCase(fetchEmotionAnalytics.fulfilled, (state, action) => {
        state.emotions = action.payload;
      });
  },
});

export const { clearDashboard } = analyticsSlice.actions;
export default analyticsSlice.reducer;
