import { createSelector } from '@reduxjs/toolkit';
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from '@/constants';
import type { Category } from '@/types';
import type { RootState } from './index';

// ---------- auth ----------
export const selectCurrentUser = (state: RootState) => state.auth.user;
export const selectIsAuthenticated = (state: RootState) => Boolean(state.auth.token && state.auth.user);
/** True once the startup session check has finished (logged in or not). */
export const selectSessionReady = (state: RootState) => state.auth.sessionStatus === 'ready';
export const selectIsAdmin = (state: RootState) => state.auth.user?.role === 'admin';

// ---------- products & categories ----------
export const selectProductList = (state: RootState) => state.products.list;
export const selectCategories = (state: RootState) => state.categories.items;

export const selectCategoryMap = createSelector([selectCategories], (categories) =>
  categories.reduce<Record<string, Category>>((map, category) => {
    map[category._id] = category;
    return map;
  }, {}),
);

// ---------- cart ----------
export const selectCartItems = (state: RootState) => state.cart.items;

export const selectCartCount = createSelector([selectCartItems], (items) =>
  items.reduce((sum, item) => sum + item.quantity, 0),
);

export const selectCartTotals = createSelector([selectCartItems], (items) => {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  return { subtotal, shipping, total: subtotal + shipping };
});

// ---------- wishlist ----------
export const selectWishlistItems = (state: RootState) => state.wishlist.items;
export const selectWishlistIds = createSelector([selectWishlistItems], (items) => new Set(items.map((i) => i.productId)));
