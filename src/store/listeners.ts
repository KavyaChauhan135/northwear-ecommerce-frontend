import { createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';
import { loginUser, registerUser, restoreSession } from './slices/authSlice';
import { fetchCart, mergeGuestCart } from './slices/cartSlice';
import { fetchWishlist } from './slices/wishlistSlice';
import type { AppDispatch, RootState } from './index';

/** Side effects that keep the account's cart and wishlist in sync with the session. */
export const listenerMiddleware = createListenerMiddleware();
const startAppListening = listenerMiddleware.startListening.withTypes<RootState, AppDispatch>();

// Fresh login/registration: merge the guest cart into the account and load the wishlist.
startAppListening({
  matcher: isAnyOf(loginUser.fulfilled, registerUser.fulfilled),
  effect: async (_action, api) => {
    api.dispatch(mergeGuestCart());
    api.dispatch(fetchWishlist());
  },
});

// Session restored from the refresh-token cookie on page load: the server cart is the source of truth.
startAppListening({
  actionCreator: restoreSession.fulfilled,
  effect: async (_action, api) => {
    api.dispatch(fetchCart());
    api.dispatch(fetchWishlist());
  },
});
