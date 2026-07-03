import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { aiAPI } from '../../services/api';

export const fetchSuggestions = createAsyncThunk('ai/suggestions', async (_, { rejectWithValue }) => {
  try {
    const res = await aiAPI.getSuggestions();
    return res.data;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const sendChatMessage = createAsyncThunk('ai/chat', async (data, { rejectWithValue }) => {
  try {
    const res = await aiAPI.chat(data);
    return res.data;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

const aiSlice = createSlice({
  name: 'ai',
  initialState: {
    suggestions: null,
    chatMessages: [],
    chatId: null,
    chatLoading: false,
  },
  reducers: {
    clearChat: (state) => {
      state.chatMessages = [];
      state.chatId = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSuggestions.fulfilled, (state, action) => {
        state.suggestions = action.payload;
      })
      .addCase(sendChatMessage.pending, (state) => {
        state.chatLoading = true;
      })
      .addCase(sendChatMessage.fulfilled, (state, action) => {
        state.chatLoading = false;
        state.chatId = action.payload.chatId;
        state.chatMessages.push(
          { role: 'user', content: action.payload.contextEntries?.length ? '' : '' },
          { role: 'assistant', content: action.payload.response }
        );
      })
      .addCase(sendChatMessage.rejected, (state) => {
        state.chatLoading = false;
      });
  },
});

export const { clearChat } = aiSlice.actions;
export default aiSlice.reducer;
