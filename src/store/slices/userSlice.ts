import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { PaginatedResponse, Pagination, RequestStatus, User, UserQuery, UserUpdate } from '@/types';
import { userService } from '@/services';
import { toErrorMessage, type ThunkConfig } from '../thunkUtils';
import { logoutUser, sessionExpired } from './authSlice';

/** User management state for the admin dashboard. */
interface UserState {
  items: User[];
  pagination: Pagination | null;
  status: RequestStatus;
}

const initialState: UserState = { items: [], pagination: null, status: 'idle' };

export const fetchUsers = createAsyncThunk<PaginatedResponse<User>, UserQuery | undefined, ThunkConfig>(
  'users/fetchAll',
  async (query = {}, { rejectWithValue }) => {
    try {
      return await userService.getAll(query);
    } catch (error) {
      return rejectWithValue(toErrorMessage(error));
    }
  },
);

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
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchUsers.rejected, (state) => {
        state.status = 'failed';
      })
      .addCase(updateUser.fulfilled, (state, action) => {
        state.items = state.items.map((u) => (u._id === action.payload._id ? action.payload : u));
      })
      .addCase(deleteUser.fulfilled, (state, action) => {
        state.items = state.items.filter((u) => u._id !== action.payload);
        if (state.pagination) state.pagination.total -= 1;
      })
      .addCase(logoutUser.fulfilled, () => initialState)
      .addCase(sessionExpired, () => initialState);
  },
});

export default userSlice.reducer;
