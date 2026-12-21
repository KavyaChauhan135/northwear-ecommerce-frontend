import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { AuthResponse, LoginCredentials, RegisterPayload, RequestStatus, User } from '@/types';
import { authService } from '@/services';
import { toErrorMessage, type ThunkConfig } from '../thunkUtils';

/**
 * `idle` → the app has not asked the server about the session yet,
 * `checking` → POST /auth/refresh is in flight, `ready` → we know whether the user is logged in.
 */
type SessionStatus = 'idle' | 'checking' | 'ready';

interface AuthState {
  user: User | null;
  /** Short-lived access token. Kept in memory only — never written to localStorage. */
  token: string | null;
  status: RequestStatus;
  sessionStatus: SessionStatus;
}

const initialAuthState: AuthState = { user: null, token: null, status: 'idle', sessionStatus: 'idle' };

/** Logged out, with the session check already done. */
const loggedOutState: AuthState = { ...initialAuthState, sessionStatus: 'ready' };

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

/**
 * Restores the session on app start: the browser sends the httpOnly refresh-token cookie to
 * POST /auth/refresh, which returns the user and a fresh access token. No cookie (or an expired
 * or revoked one) means the visitor is a guest. Runs once, even under React StrictMode.
 */
export const restoreSession = createAsyncThunk<AuthResponse, void, ThunkConfig>(
  'auth/restoreSession',
  async (_, { rejectWithValue }) => {
    try {
      return (await authService.refresh()).data;
    } catch (error) {
      return rejectWithValue(toErrorMessage(error));
    }
  },
  { condition: (_, { getState }) => getState().auth.sessionStatus === 'idle' },
);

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
    /** The refresh token expired or was revoked (dispatched by the Axios interceptor). */
    sessionExpired: () => loggedOutState,
    /** A new access token was issued by POST /auth/refresh. */
    tokenRefreshed: (state, action: PayloadAction<AuthResponse>) => {
      state.token = action.payload.token;
      state.user = action.payload.user;
    },
  },
  extraReducers: (builder) => {
    const pending = (state: AuthState) => {
      state.status = 'loading';
    };
    const fulfilled = (state: AuthState, action: PayloadAction<AuthResponse>) => {
      state.status = 'succeeded';
      state.user = action.payload.user;
      state.token = action.payload.token;
    };
    const rejected = (state: AuthState) => {
      state.status = 'failed';
    };
    builder
      .addCase(loginUser.pending, pending)
      .addCase(loginUser.fulfilled, fulfilled)
      .addCase(loginUser.rejected, rejected)
      .addCase(registerUser.pending, pending)
      .addCase(registerUser.fulfilled, fulfilled)
      .addCase(registerUser.rejected, rejected)
      .addCase(restoreSession.pending, (state) => {
        state.sessionStatus = 'checking';
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.sessionStatus = 'ready';
      })
      .addCase(restoreSession.rejected, () => loggedOutState)
      .addCase(logoutUser.fulfilled, () => loggedOutState);
  },
});

export const { sessionExpired, tokenRefreshed } = authSlice.actions;
export default authSlice.reducer;
