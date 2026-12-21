import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { Pagination, Product, ProductInput, ProductListResponse, ProductQuery, RequestStatus } from '@/types';
import { productService } from '@/services';
import { toErrorMessage, type ThunkConfig } from '../thunkUtils';

interface ListState {
  items: Product[];
  pagination: Pagination | null;
  categoryCounts: Record<string, number>;
  status: RequestStatus;
  error: string | null;
  /** Ignore responses of superseded requests (fast filter changes). */
  requestId: string | null;
}

interface CollectionState {
  items: Product[];
  status: RequestStatus;
}

interface ProductState {
  /** Paginated results for the shop and the admin table. */
  list: ListState;
  featured: CollectionState;
  latest: CollectionState;
  related: CollectionState;
  selected: Product | null;
  detailStatus: RequestStatus;
  error: string | null;
}

const emptyCollection: CollectionState = { items: [], status: 'idle' };

const initialState: ProductState = {
  list: { items: [], pagination: null, categoryCounts: {}, status: 'idle', error: null, requestId: null },
  featured: emptyCollection,
  latest: emptyCollection,
  related: emptyCollection,
  selected: null,
  detailStatus: 'idle',
  error: null,
};

const fetchList = (query: ProductQuery) => productService.getAll(query);

export const fetchProducts = createAsyncThunk<ProductListResponse, ProductQuery | undefined, ThunkConfig>(
  'products/fetchAll',
  async (query = {}, { rejectWithValue }) => {
    try {
      return await fetchList(query);
    } catch (error) {
      return rejectWithValue(toErrorMessage(error));
    }
  },
);

export const fetchFeaturedProducts = createAsyncThunk<Product[], void, ThunkConfig>(
  'products/fetchFeatured',
  async (_, { rejectWithValue }) => {
    try {
      return (await fetchList({ featured: true, limit: 4 })).data;
    } catch (error) {
      return rejectWithValue(toErrorMessage(error));
    }
  },
);

export const fetchLatestProducts = createAsyncThunk<Product[], void, ThunkConfig>(
  'products/fetchLatest',
  async (_, { rejectWithValue }) => {
    try {
      return (await fetchList({ sort: 'newest', limit: 8 })).data;
    } catch (error) {
      return rejectWithValue(toErrorMessage(error));
    }
  },
);

export const fetchRelatedProducts = createAsyncThunk<Product[], Product, ThunkConfig>(
  'products/fetchRelated',
  async (product, { rejectWithValue }) => {
    try {
      const { data } = await fetchList({ category: product.category, limit: 5 });
      return data.filter((p) => p._id !== product._id).slice(0, 4);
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

const replaceIn = (items: Product[], product: Product) => items.map((p) => (p._id === product._id ? product : p));

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // ----- paginated list -----
      .addCase(fetchProducts.pending, (state, action) => {
        state.list.status = 'loading';
        state.list.error = null;
        state.list.requestId = action.meta.requestId;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        if (state.list.requestId !== action.meta.requestId) return;
        state.list.status = 'succeeded';
        state.list.items = action.payload.data;
        state.list.pagination = action.payload.pagination;
        state.list.categoryCounts = action.payload.facets?.categories ?? {};
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        if (state.list.requestId !== action.meta.requestId) return;
        state.list.status = 'failed';
        state.list.error = action.payload ?? 'Failed to load products';
      })
      // ----- home page collections -----
      .addCase(fetchFeaturedProducts.pending, (state) => {
        state.featured.status = 'loading';
      })
      .addCase(fetchFeaturedProducts.fulfilled, (state, action) => {
        state.featured = { items: action.payload, status: 'succeeded' };
      })
      .addCase(fetchFeaturedProducts.rejected, (state) => {
        state.featured.status = 'failed';
      })
      .addCase(fetchLatestProducts.pending, (state) => {
        state.latest.status = 'loading';
      })
      .addCase(fetchLatestProducts.fulfilled, (state, action) => {
        state.latest = { items: action.payload, status: 'succeeded' };
      })
      .addCase(fetchLatestProducts.rejected, (state) => {
        state.latest.status = 'failed';
      })
      .addCase(fetchRelatedProducts.pending, (state) => {
        state.related = { items: [], status: 'loading' };
      })
      .addCase(fetchRelatedProducts.fulfilled, (state, action) => {
        state.related = { items: action.payload, status: 'succeeded' };
      })
      // ----- details -----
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
      // ----- admin mutations -----
      .addCase(createProduct.fulfilled, (state, action) => {
        state.list.items.unshift(action.payload);
        if (state.list.pagination) state.list.pagination.total += 1;
      })
      .addCase(updateProduct.fulfilled, (state, action) => {
        state.list.items = replaceIn(state.list.items, action.payload);
        state.featured.items = replaceIn(state.featured.items, action.payload);
        state.latest.items = replaceIn(state.latest.items, action.payload);
        if (state.selected?._id === action.payload._id) state.selected = action.payload;
      })
      .addCase(deleteProduct.fulfilled, (state, action) => {
        const keep = (p: Product) => p._id !== action.payload;
        state.list.items = state.list.items.filter(keep);
        state.featured.items = state.featured.items.filter(keep);
        state.latest.items = state.latest.items.filter(keep);
        if (state.list.pagination) state.list.pagination.total -= 1;
      });
  },
});

export default productSlice.reducer;
