import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { journalAPI } from '../../services/api';

export const fetchJournals = createAsyncThunk('journal/fetchAll', async (params, { rejectWithValue }) => {
  try {
    const res = await journalAPI.getAll(params);
    return res;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const createJournal = createAsyncThunk('journal/create', async (data, { rejectWithValue }) => {
  try {
    const res = await journalAPI.create(data);
    return res.data;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const analyzeJournal = createAsyncThunk('journal/analyze', async (id, { rejectWithValue }) => {
  try {
    const res = await journalAPI.analyze(id);
    return res.data;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

const journalSlice = createSlice({
  name: 'journal',
  initialState: {
    journals: [],
    currentJournal: null,
    pagination: null,
    loading: false,
    error: null,
  },
  reducers: {
    setCurrentJournal: (state, action) => {
      state.currentJournal = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchJournals.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchJournals.fulfilled, (state, action) => {
        state.loading = false;
        state.journals = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchJournals.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createJournal.fulfilled, (state, action) => {
        state.journals.unshift(action.payload);
      })
      .addCase(analyzeJournal.fulfilled, (state, action) => {
        const idx = state.journals.findIndex((j) => j._id === action.payload.journal._id);
        if (idx !== -1) state.journals[idx] = action.payload.journal;
      });
  },
});

export const { setCurrentJournal } = journalSlice.actions;
export default journalSlice.reducer;
