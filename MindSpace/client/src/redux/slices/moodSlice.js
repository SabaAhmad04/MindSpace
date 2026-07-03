import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { moodAPI } from '../../services/api';

export const fetchTodayMood = createAsyncThunk('mood/today', async (_, { rejectWithValue }) => {
  try {
    const res = await moodAPI.getToday();
    return res.data;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const createMood = createAsyncThunk('mood/create', async (data, { rejectWithValue }) => {
  try {
    const res = await moodAPI.create(data);
    return res.data;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const fetchMoodAnalytics = createAsyncThunk('mood/analytics', async (params, { rejectWithValue }) => {
  try {
    const res = await moodAPI.getAnalytics(params);
    return res.data;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

const moodSlice = createSlice({
  name: 'mood',
  initialState: {
    todayMood: null,
    analytics: null,
    loading: false,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchTodayMood.fulfilled, (state, action) => {
        state.todayMood = action.payload;
      })
      .addCase(createMood.fulfilled, (state, action) => {
        state.todayMood = action.payload;
      })
      .addCase(fetchMoodAnalytics.fulfilled, (state, action) => {
        state.analytics = action.payload;
      });
  },
});

export default moodSlice.reducer;
