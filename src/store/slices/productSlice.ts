import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { Product, ProductInput, ProductQuery, RequestStatus } from '@/types';
import { productService } from '@/services';
import { toErrorMessage, type ThunkConfig } from '../thunkUtils';

interface ProductState {
  items: Product[];
  selected: Product | null;
  status: RequestStatus;
  detailStatus: RequestStatus;
  error: string | null;
}

const initialState: ProductState = { items: [], selected: null, status: 'idle', detailStatus: 'idle', error: null };

export const fetchProducts = createAsyncThunk<Product[], ProductQuery | undefined, ThunkConfig>(
  'products/fetchAll',
  async (query, { rejectWithValue }) => {
    try {
      return (await productService.getAll(query)).data;
    } catch (error) {
      return rejectWithValue(toErrorMessage(error));
    }
  },
);

export const fetchProductById = createAsyncThunk<Product, string, ThunkConfig>(
  'products/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      return (await productService.getById(id)).data;
    } catch (error) {
      return rejectWithValue(toErrorMessage(error));
    }
  },
);

export const createProduct = createAsyncThunk<Product, ProductInput, ThunkConfig>(
  'products/create',
  async (input, { rejectWithValue }) => {
    try {
      return (await productService.create(input)).data;
    } catch (error) {
      return rejectWithValue(toErrorMessage(error));
    }
  },
);

export const updateProduct = createAsyncThunk<Product, { id: string; changes: Partial<ProductInput> }, ThunkConfig>(
  'products/update',
  async ({ id, changes }, { rejectWithValue }) => {
    try {
      return (await productService.update(id, changes)).data;
    } catch (error) {
      return rejectWithValue(toErrorMessage(error));
    }
  },
);

export const deleteProduct = createAsyncThunk<string, string, ThunkConfig>(
  'products/delete',
  async (id, { rejectWithValue }) => {
    try {
      return (await productService.remove(id)).data._id;
    } catch (error) {
      return rejectWithValue(toErrorMessage(error));
    }
  },
);

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Failed to load products';
      })
      .addCase(fetchProductById.pending, (state) => {
        state.detailStatus = 'loading';
        state.error = null;
      })
      .addCase(fetchProductById.fulfilled, (state, action) => {
        state.detailStatus = 'succeeded';
        state.selected = action.payload;
      })
      .addCase(fetchProductById.rejected, (state, action) => {
        state.detailStatus = 'failed';
        state.selected = null;
        state.error = action.payload ?? 'Failed to load product';
      })
      .addCase(createProduct.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(updateProduct.fulfilled, (state, action) => {
        state.items = state.items.map((p) => (p._id === action.payload._id ? action.payload : p));
        if (state.selected?._id === action.payload._id) state.selected = action.payload;
      })
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.items = state.items.filter((p) => p._id !== action.payload);
      });
  },
});

export default productSlice.reducer;
