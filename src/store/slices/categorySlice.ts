import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { Category, CategoryInput, RequestStatus } from '@/types';
import { categoryService } from '@/services';
import { toErrorMessage, type ThunkConfig } from '../thunkUtils';

interface CategoryState {
  items: Category[];
  status: RequestStatus;
  error: string | null;
}

const initialState: CategoryState = { items: [], status: 'idle', error: null };

export const fetchCategories = createAsyncThunk<Category[], void, ThunkConfig>(
  'categories/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      return (await categoryService.getAll()).data;
    } catch (error) {
      return rejectWithValue(toErrorMessage(error));
    }
  },
);

export const createCategory = createAsyncThunk<Category, CategoryInput, ThunkConfig>(
  'categories/create',
  async (input, { rejectWithValue }) => {
    try {
      return (await categoryService.create(input)).data;
    } catch (error) {
      return rejectWithValue(toErrorMessage(error));
    }
  },
);

export const updateCategory = createAsyncThunk<Category, { id: string; changes: Partial<CategoryInput> }, ThunkConfig>(
  'categories/update',
  async ({ id, changes }, { rejectWithValue }) => {
    try {
      return (await categoryService.update(id, changes)).data;
    } catch (error) {
      return rejectWithValue(toErrorMessage(error));
    }
  },
);

export const deleteCategory = createAsyncThunk<string, string, ThunkConfig>(
  'categories/delete',
  async (id, { rejectWithValue }) => {
    try {
      return (await categoryService.remove(id)).data._id;
    } catch (error) {
      return rejectWithValue(toErrorMessage(error));
    }
  },
);

const categorySlice = createSlice({
  name: 'categories',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategories.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Failed to load categories';
      })
      .addCase(createCategory.fulfilled, (state, action) => {
        state.items.push(action.payload);
      })
      .addCase(updateCategory.fulfilled, (state, action) => {
        state.items = state.items.map((c) => (c._id === action.payload._id ? action.payload : c));
      })
      .addCase(deleteCategory.fulfilled, (state, action) => {
        state.items = state.items.filter((c) => c._id !== action.payload);
      });
  },
});

export default categorySlice.reducer;
