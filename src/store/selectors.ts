import { createSelector } from '@reduxjs/toolkit';
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from '@/constants';
import type { Category } from '@/types';
import type { RootState } from './index';

// ---------- auth ----------
export const selectAuth = (state: RootState) => state.auth;
export const selectCurrentUser = (state: RootState) => state.auth.user;
export const selectIsAuthenticated = (state: RootState) => Boolean(state.auth.token && state.auth.user);
export const selectIsAdmin = (state: RootState) => state.auth.user?.role === 'admin';

// ---------- products & categories ----------
export const selectProducts = (state: RootState) => state.products.items;
export const selectCategories = (state: RootState) => state.categories.items;

export const selectCategoryMap = createSelector([selectCategories], (categories) =>
  categories.reduce<Record<string, Category>>((map, category) => {
    map[category._id] = category;
    return map;
  }, {}),
);

export const selectFeaturedProducts = createSelector([selectProducts], (products) =>
  products.filter((p) => p.isFeatured).slice(0, 4),
);

export const selectLatestProducts = createSelector([selectProducts], (products) =>
  [...products].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)).slice(0, 8),
);

export const selectPriceBounds = createSelector([selectProducts], (products) => {
  if (products.length === 0) return { min: 0, max: 0 };
  const prices = products.map((p) => p.price);
  return { min: Math.min(...prices), max: Math.max(...prices) };
});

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
