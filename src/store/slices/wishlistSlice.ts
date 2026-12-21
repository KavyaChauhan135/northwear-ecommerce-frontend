import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Product, WishlistItem } from '@/types';
import { logoutUser } from './authSlice';

export interface WishlistState {
  items: WishlistItem[];
}

export const initialWishlistState: WishlistState = { items: [] };

export const toWishlistItem = (product: Product): WishlistItem => ({
  productId: product._id,
  name: product.name,
  image: product.images[0] ?? '',
  price: product.price,
  originalPrice: product.originalPrice,
  category: product.category,
  addedAt: new Date().toISOString(),
});

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: initialWishlistState,
  reducers: {
    addToWishlist: (state, action: PayloadAction<WishlistItem>) => {
      if (!state.items.some((i) => i.productId === action.payload.productId)) state.items.unshift(action.payload);
    },
    removeFromWishlist: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((i) => i.productId !== action.payload);
    },
    clearWishlist: () => initialWishlistState,
  },
  extraReducers: (builder) => {
    builder.addCase(logoutUser.fulfilled, () => initialWishlistState);
  },
});

export const { addToWishlist, removeFromWishlist, clearWishlist } = wishlistSlice.actions;
export default wishlistSlice.reducer;
