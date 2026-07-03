import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { habitAPI } from '../../services/api';

export const fetchHabits = createAsyncThunk('habit/fetchAll', async (params, { rejectWithValue }) => {
  try {
    const res = await habitAPI.getAll(params);
    return res.data;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const createHabit = createAsyncThunk('habit/create', async (data, { rejectWithValue }) => {
  try {
    const res = await habitAPI.create(data);
    return res.data;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const fetchStreaks = createAsyncThunk('habit/streaks', async (params, { rejectWithValue }) => {
  try {
    const res = await habitAPI.getStreaks(params);
    return res.data;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

const habitSlice = createSlice({
  name: 'habit',
  initialState: {
    habits: [],
    streaks: {},
    loading: false,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchHabits.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchHabits.fulfilled, (state, action) => {
        state.loading = false;
        state.habits = action.payload;
      })
      .addCase(createHabit.fulfilled, (state, action) => {
        state.habits.unshift(action.payload);
      })
      .addCase(fetchStreaks.fulfilled, (state, action) => {
        state.streaks = action.payload;
      });
  },
});

export default habitSlice.reducer;
