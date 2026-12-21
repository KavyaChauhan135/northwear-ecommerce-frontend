import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { STORAGE_KEYS } from '@/constants';
import { storage } from '@/utils/storage';
import authReducer, { initialAuthState, type AuthState } from './slices/authSlice';
import productReducer from './slices/productSlice';
import categoryReducer from './slices/categorySlice';
import cartReducer, { initialCartState, type CartState } from './slices/cartSlice';
import wishlistReducer, { initialWishlistState, type WishlistState } from './slices/wishlistSlice';
import userReducer from './slices/userSlice';
import orderReducer from './slices/orderSlice';

const rootReducer = combineReducers({
  auth: authReducer,
  products: productReducer,
  categories: categoryReducer,
  cart: cartReducer,
  wishlist: wishlistReducer,
  users: userReducer,
  orders: orderReducer,
});

// Restore the persisted slices (status/error are reset on load).
const persistedAuth = storage.get<Pick<AuthState, 'user' | 'token'>>(STORAGE_KEYS.auth, { user: null, token: null });

const preloadedState = {
  auth: { ...initialAuthState, user: persistedAuth.user, token: persistedAuth.token },
  cart: storage.get<CartState>(STORAGE_KEYS.cart, initialCartState),
  wishlist: storage.get<WishlistState>(STORAGE_KEYS.wishlist, initialWishlistState),
};

export const store = configureStore({
  reducer: rootReducer,
  preloadedState,
  devTools: import.meta.env.DEV,
});

// Persist auth, cart and wishlist whenever they change.
let previous = store.getState();
store.subscribe(() => {
  const state = store.getState();
  if (state.auth.user !== previous.auth.user || state.auth.token !== previous.auth.token) {
    storage.set(STORAGE_KEYS.auth, { user: state.auth.user, token: state.auth.token });
  }
  if (state.cart !== previous.cart) storage.set(STORAGE_KEYS.cart, state.cart);
  if (state.wishlist !== previous.wishlist) storage.set(STORAGE_KEYS.wishlist, state.wishlist);
  previous = state;
});

export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = typeof store.dispatch;
