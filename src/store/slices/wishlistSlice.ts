import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { Product, WishlistItem } from '@/types';
import { wishlistService } from '@/services';
import { toErrorMessage, type ThunkConfig } from '../thunkUtils';
import { logoutUser, sessionExpired } from './authSlice';

/** Account wishlist stored on the server (/api/wishlist). Toggles are optimistic. */
interface WishlistState {
  items: WishlistItem[];
}

const initialWishlistState: WishlistState = { items: [] };

const toWishlistItem = (product: Product): WishlistItem => ({
  productId: product._id,
  name: product.name,
  image: product.images[0] ?? '',
  price: product.price,
  originalPrice: product.originalPrice,
  category: product.category,
  addedAt: new Date().toISOString(),
});

export const fetchWishlist = createAsyncThunk<WishlistItem[], void, ThunkConfig>('wishlist/fetch', async (_, { rejectWithValue }) => {
  try {
    return (await wishlistService.get()).data;
  } catch (error) {
    return rejectWithValue(toErrorMessage(error));
  }
});

export const addToWishlist = createAsyncThunk<WishlistItem[], Product, ThunkConfig>(
  'wishlist/add',
  async (product, { rejectWithValue }) => {
    try {
      return (await wishlistService.add(product._id)).data;
    } catch (error) {
      return rejectWithValue(toErrorMessage(error));
    }
  },
);

export const removeFromWishlist = createAsyncThunk<WishlistItem[], string, ThunkConfig>(
  'wishlist/remove',
  async (productId, { rejectWithValue }) => {
    try {
      return (await wishlistService.remove(productId)).data;
    } catch (error) {
      return rejectWithValue(toErrorMessage(error));
    }
  },
);

export const clearWishlist = createAsyncThunk<WishlistItem[], void, ThunkConfig>('wishlist/clear', async (_, { rejectWithValue }) => {
  try {
    return (await wishlistService.clear()).data;
  } catch (error) {
    return rejectWithValue(toErrorMessage(error));
  }
});

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: initialWishlistState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // optimistic updates — the server response then replaces the list
      .addCase(addToWishlist.pending, (state, action) => {
        const product = action.meta.arg;
        if (!state.items.some((i) => i.productId === product._id)) state.items.unshift(toWishlistItem(product));
      })
      .addCase(addToWishlist.rejected, (state, action) => {
        state.items = state.items.filter((i) => i.productId !== action.meta.arg._id);
      })
      .addCase(removeFromWishlist.pending, (state, action) => {
        state.items = state.items.filter((i) => i.productId !== action.meta.arg);
      })
      .addCase(clearWishlist.pending, (state) => {
        state.items = [];
      });

    for (const thunk of [fetchWishlist, addToWishlist, removeFromWishlist, clearWishlist]) {
      builder.addCase(thunk.fulfilled, (state, action) => {
        state.items = action.payload;
      });
    }
    builder.addCase(logoutUser.fulfilled, () => initialWishlistState).addCase(sessionExpired, () => initialWishlistState);
  },
});

export default wishlistSlice.reducer;
