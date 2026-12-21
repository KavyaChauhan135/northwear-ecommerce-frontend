import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { AdminStats, RequestStatus } from '@/types';
import { adminService } from '@/services';
import { toErrorMessage, type ThunkConfig } from '../thunkUtils';
import { logoutUser, sessionExpired } from './authSlice';

interface AdminState {
  stats: AdminStats | null;
  status: RequestStatus;
  error: string | null;
}

const initialState: AdminState = { stats: null, status: 'idle', error: null };

export const fetchAdminStats = createAsyncThunk<AdminStats, void, ThunkConfig>('admin/fetchStats', async (_, { rejectWithValue }) => {
  try {
    return (await adminService.getStats()).data;
  } catch (error) {
    return rejectWithValue(toErrorMessage(error));
  }
});

const adminSlice = createSlice({
  name: 'admin',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminStats.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchAdminStats.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.stats = action.payload;
      })
      .addCase(fetchAdminStats.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Failed to load stats';
      })
      .addCase(logoutUser.fulfilled, () => initialState)
      .addCase(sessionExpired, () => initialState);
  },
});

export default adminSlice.reducer;
