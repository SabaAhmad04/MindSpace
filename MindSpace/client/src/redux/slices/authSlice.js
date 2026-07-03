import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { authAPI } from '../../services/api';

export const loadUser = createAsyncThunk('auth/loadUser', async (_, { rejectWithValue }) => {
  try {
    const res = await authAPI.getMe();
    return res.data;
  } catch (error) {
    localStorage.removeItem('token');
    return rejectWithValue(error.message);
  }
});

export const login = createAsyncThunk('auth/login', async (data, { rejectWithValue }) => {
  try {
    const res = await authAPI.login(data);
    if (res.data?.needsVerification) {
      return { needsVerification: true, email: res.data.email };
    }
    localStorage.setItem('token', res.data.token);
    return res.data;
  } catch (error) {
    if (error.data?.needsVerification) {
      return rejectWithValue({ needsVerification: true, email: error.data.email, message: error.message });
    }
    return rejectWithValue(error.message);
  }
});

export const signup = createAsyncThunk('auth/signup', async (data, { rejectWithValue }) => {
  try {
    const res = await authAPI.signup(data);
    return { needsVerification: true, email: res.data?.email || data.email };
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const googleAuth = createAsyncThunk('auth/google', async (data, { rejectWithValue }) => {
  try {
    console.log('[GOOGLE] Sending credential to POST /api/auth/google');
    const res = await authAPI.googleAuth(data);
    console.log('[GOOGLE] ✅ Response received, storing token');
    localStorage.setItem('token', res.data.token);
    return res.data;
  } catch (error) {
    console.error('[GOOGLE] ❌ API error:', error);
    return rejectWithValue(error.message);
  }
});

export const verifyOTP = createAsyncThunk('auth/verifyOTP', async (data, { rejectWithValue }) => {
  try {
    const res = await authAPI.verifyOTP(data);
    localStorage.setItem('token', res.data.token);
    return res.data;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const deleteAccount = createAsyncThunk('auth/deleteAccount', async (_, { rejectWithValue }) => {
  try {
    await authAPI.deleteAccount();
    localStorage.removeItem('token');
    return true;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    isAuthenticated: false,
    loading: false,
    error: null,
  },
  reducers: {
    logout: (state) => {
      localStorage.removeItem('token');
      state.user = null;
      state.isAuthenticated = false;
      state.loading = false;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadUser.pending, (state) => { state.loading = true; })
      .addCase(loadUser.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload;
      })
      .addCase(loadUser.rejected, (state) => {
        state.loading = false;
        state.isAuthenticated = false;
        state.user = null;
      })
      .addCase(login.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload;
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        const payload = action.payload;
        if (typeof payload === 'object' && payload !== null && payload.needsVerification) {
          state.error = payload;
        } else {
          state.error = typeof payload === 'string' ? payload : payload?.message || 'Login failed';
        }
      })
      .addCase(signup.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(signup.fulfilled, (state) => {
        state.loading = false;
        state.isAuthenticated = false;
      })
      .addCase(signup.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(googleAuth.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(googleAuth.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload;
      })
      .addCase(googleAuth.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(verifyOTP.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload;
      })
      .addCase(deleteAccount.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.loading = false;
        state.error = null;
      });
  },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
