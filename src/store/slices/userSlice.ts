import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { RequestStatus, User } from '@/types';
import { userService } from '@/services';
import type { UserUpdate } from '@/services/userService';
import { toErrorMessage, type ThunkConfig } from '../thunkUtils';
import { logoutUser, sessionExpired } from './authSlice';

/** User management state for the admin dashboard. */
interface UserState {
  items: User[];
  status: RequestStatus;
  error: string | null;
}

const initialState: UserState = { items: [], status: 'idle', error: null };

export const fetchUsers = createAsyncThunk<User[], void, ThunkConfig>('users/fetchAll', async (_, { rejectWithValue }) => {
  try {
    return (await userService.getAll()).data;
  } catch (error) {
    return rejectWithValue(toErrorMessage(error));
  }
});

export const updateUser = createAsyncThunk<User, { id: string; changes: UserUpdate }, ThunkConfig>(
  'users/update',
  async ({ id, changes }, { rejectWithValue }) => {
    try {
      return (await userService.update(id, changes)).data;
    } catch (error) {
      return rejectWithValue(toErrorMessage(error));
    }
  },
);

export const deleteUser = createAsyncThunk<string, string, ThunkConfig>('users/delete', async (id, { rejectWithValue }) => {
  try {
    return (await userService.remove(id)).data._id;
  } catch (error) {
    return rejectWithValue(toErrorMessage(error));
  }
});

const userSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Failed to load users';
      })
      .addCase(updateUser.fulfilled, (state, action) => {
        state.items = state.items.map((u) => (u._id === action.payload._id ? action.payload : u));
      })
      .addCase(deleteUser.fulfilled, (state, action) => {
        state.items = state.items.filter((u) => u._id !== action.payload);
      })
      .addCase(logoutUser.fulfilled, () => initialState)
      .addCase(sessionExpired, () => initialState);
  },
});

export default userSlice.reducer;
