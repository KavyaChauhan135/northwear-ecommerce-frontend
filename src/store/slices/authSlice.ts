import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { AuthResponse, LoginCredentials, RegisterPayload, RequestStatus, User } from '@/types';
import { authService } from '@/services';
import { toErrorMessage, type ThunkConfig } from '../thunkUtils';

export interface AuthState {
  user: User | null;
  token: string | null;
  status: RequestStatus;
  error: string | null;
}

export const initialAuthState: AuthState = { user: null, token: null, status: 'idle', error: null };

export const loginUser = createAsyncThunk<AuthResponse, LoginCredentials, ThunkConfig>(
  'auth/login',
  async (credentials, { rejectWithValue }) => {
    try {
      return (await authService.login(credentials)).data;
    } catch (error) {
      return rejectWithValue(toErrorMessage(error));
    }
  },
);

export const registerUser = createAsyncThunk<AuthResponse, RegisterPayload, ThunkConfig>(
  'auth/register',
  async (payload, { rejectWithValue }) => {
    try {
      return (await authService.register(payload)).data;
    } catch (error) {
      return rejectWithValue(toErrorMessage(error));
    }
  },
);

/** Re-validates a persisted token on app start (GET /auth/me). */
export const refreshSession = createAsyncThunk<User, void, ThunkConfig>('auth/refreshSession', async (_, { rejectWithValue }) => {
  try {
    return (await authService.me()).data;
  } catch (error) {
    return rejectWithValue(toErrorMessage(error));
  }
});

export const logoutUser = createAsyncThunk('auth/logoutUser', async () => {
  try {
    await authService.logout();
  } catch {
    /* log out locally even if the server call fails */
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState: initialAuthState,
  reducers: {
    /** Synchronous logout, used by the 401 interceptor. */
    sessionExpired: () => initialAuthState,
    setUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
    },
    clearAuthError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    const pending = (state: AuthState) => {
      state.status = 'loading';
      state.error = null;
    };
    const fulfilled = (state: AuthState, action: PayloadAction<AuthResponse>) => {
      state.status = 'succeeded';
      state.user = action.payload.user;
      state.token = action.payload.token;
    };
    const rejected = (state: AuthState, action: { payload?: string }) => {
      state.status = 'failed';
      state.error = action.payload ?? 'Authentication failed';
    };
    builder
      .addCase(loginUser.pending, pending)
      .addCase(loginUser.fulfilled, fulfilled)
      .addCase(loginUser.rejected, rejected)
      .addCase(registerUser.pending, pending)
      .addCase(registerUser.fulfilled, fulfilled)
      .addCase(registerUser.rejected, rejected)
      .addCase(refreshSession.fulfilled, (state, action) => {
        state.user = action.payload;
      })
      .addCase(refreshSession.rejected, () => initialAuthState)
      .addCase(logoutUser.fulfilled, () => initialAuthState);
  },
});

export const { sessionExpired, setUser, clearAuthError } = authSlice.actions;
export default authSlice.reducer;
