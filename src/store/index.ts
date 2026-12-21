import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { STORAGE_KEYS } from '@/constants';
import type { CartItem } from '@/types';
import { storage } from '@/utils/storage';
import authReducer from './slices/authSlice';
import productReducer from './slices/productSlice';
import categoryReducer from './slices/categorySlice';
import cartReducer, { initialCartState } from './slices/cartSlice';
import wishlistReducer from './slices/wishlistSlice';
import userReducer from './slices/userSlice';
import orderReducer from './slices/orderSlice';
import adminReducer from './slices/adminSlice';
import { listenerMiddleware } from './listeners';

const rootReducer = combineReducers({
  auth: authReducer,
  products: productReducer,
  categories: categoryReducer,
  cart: cartReducer,
  wishlist: wishlistReducer,
  users: userReducer,
  orders: orderReducer,
  admin: adminReducer,
});

// The session is NOT stored in the browser: the access token stays in memory and the session is
// restored from the httpOnly refresh-token cookie on startup (see restoreSession). Only the guest
// cart is kept in localStorage. Remove the session that older versions saved there.
storage.remove('nw_auth');
const persistedCart = storage.get<{ items: CartItem[] }>(STORAGE_KEYS.cart, { items: [] });

export const store = configureStore({
  reducer: rootReducer,
  preloadedState: {
    cart: { ...initialCartState, items: Array.isArray(persistedCart.items) ? persistedCart.items : [] },
  },
  middleware: (getDefault) => getDefault().prepend(listenerMiddleware.middleware),
  devTools: import.meta.env.DEV,
});

// Keep the guest cart in localStorage. A logged-in user's cart lives on the server, so nothing
// is stored for it (and the guest copy is dropped once it has been merged into the account).
let previous = store.getState();
store.subscribe(() => {
  const state = store.getState();
  const loggedIn = Boolean(state.auth.user);
  const changed = state.cart.items !== previous.cart.items || loggedIn !== Boolean(previous.auth.user);
  if (changed) {
    if (loggedIn) storage.remove(STORAGE_KEYS.cart);
    else storage.set(STORAGE_KEYS.cart, { items: state.cart.items });
  }
  previous = state;
});

export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = typeof store.dispatch;
