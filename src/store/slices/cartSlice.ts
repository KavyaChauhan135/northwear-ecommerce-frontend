import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { CartItem, CartItemPayload, Product, ProductColor, Size } from '@/types';
import { cartService } from '@/services';
import { isLoggedIn, toErrorMessage, type ThunkConfig } from '../thunkUtils';
import { logoutUser, sessionExpired } from './authSlice';

/**
 * Guests keep their cart in localStorage. Logged-in users use the server cart
 * (/api/cart), and the guest cart is merged into it on login (see listeners.ts).
 * Every thunk resolves with the full, updated list of lines.
 */
export interface CartState {
  items: CartItem[];
  syncing: boolean;
}

export const initialCartState: CartState = { items: [], syncing: false };

const cartLineId = (productId: string, size: Size, color: ProductColor) => `${productId}-${size}-${color.name}`;

const clamp = (value: number, max: number) => Math.max(1, Math.min(value, Math.max(max, 1)));

// ---------- pure helpers for the guest cart ----------
const addLocal = (items: CartItem[], { product, size, color, quantity = 1 }: AddToCartArgs): CartItem[] => {
  const id = cartLineId(product._id, size, color);
  const existing = items.find((i) => i.id === id);
  if (existing) return items.map((i) => (i.id === id ? { ...i, quantity: clamp(i.quantity + quantity, product.stock) } : i));
  return [
    ...items,
    {
      id,
      productId: product._id,
      name: product.name,
      image: product.images[0] ?? '',
      price: product.price,
      size,
      color,
      quantity: clamp(quantity, product.stock),
      stock: product.stock,
    },
  ];
};

export interface AddToCartArgs {
  product: Product;
  size: Size;
  color: ProductColor;
  quantity?: number;
}

const run = async <T>(fn: () => Promise<T>, rejectWithValue: (msg: string) => unknown) => {
  try {
    return await fn();
  } catch (error) {
    return rejectWithValue(toErrorMessage(error)) as never;
  }
};

export const fetchCart = createAsyncThunk<CartItem[], void, ThunkConfig>('cart/fetch', (_, { rejectWithValue }) =>
  run(async () => (await cartService.get()).data, rejectWithValue),
);

export const addToCart = createAsyncThunk<CartItem[], AddToCartArgs, ThunkConfig>('cart/add', (args, { getState, rejectWithValue }) =>
  run(async () => {
    if (!isLoggedIn(getState())) return addLocal(getState().cart.items, args);
    const { product, size, color, quantity = 1 } = args;
    return (await cartService.addItem({ productId: product._id, size, color, quantity })).data;
  }, rejectWithValue),
);

export const updateQuantity = createAsyncThunk<CartItem[], { id: string; quantity: number }, ThunkConfig>(
  'cart/updateQuantity',
  ({ id, quantity }, { getState, rejectWithValue }) =>
    run(async () => {
      if (!isLoggedIn(getState())) {
        return getState().cart.items.map((i) => (i.id === id ? { ...i, quantity: clamp(quantity, i.stock) } : i));
      }
      return (await cartService.updateItem(id, quantity)).data;
    }, rejectWithValue),
);

export const removeFromCart = createAsyncThunk<CartItem[], string, ThunkConfig>('cart/remove', (id, { getState, rejectWithValue }) =>
  run(async () => {
    if (!isLoggedIn(getState())) return getState().cart.items.filter((i) => i.id !== id);
    return (await cartService.removeItem(id)).data;
  }, rejectWithValue),
);

export const emptyCart = createAsyncThunk<CartItem[], void, ThunkConfig>('cart/empty', (_, { getState, rejectWithValue }) =>
  run(async () => {
    if (!isLoggedIn(getState())) return [];
    return (await cartService.clear()).data;
  }, rejectWithValue),
);

/** After login: push the guest lines to the server and adopt the merged cart. */
export const mergeGuestCart = createAsyncThunk<CartItem[], void, ThunkConfig>('cart/merge', (_, { getState, rejectWithValue }) =>
  run(async () => {
    const items: CartItemPayload[] = getState().cart.items.map(({ productId, size, color, quantity }) => ({
      productId,
      size,
      color,
      quantity,
    }));
    return (items.length ? await cartService.merge(items) : await cartService.get()).data;
  }, rejectWithValue),
);

const cartSlice = createSlice({
  name: 'cart',
  initialState: initialCartState,
  reducers: {
    /** Local reset, e.g. after an order (the server already emptied its cart). */
    clearCart: () => initialCartState,
  },
  extraReducers: (builder) => {
    for (const thunk of [fetchCart, addToCart, updateQuantity, removeFromCart, emptyCart, mergeGuestCart]) {
      builder
        .addCase(thunk.pending, (state) => {
          state.syncing = true;
        })
        .addCase(thunk.fulfilled, (state, action) => {
          state.syncing = false;
          state.items = action.payload;
        })
        .addCase(thunk.rejected, (state) => {
          state.syncing = false;
        });
    }
    builder.addCase(logoutUser.fulfilled, () => initialCartState).addCase(sessionExpired, () => initialCartState);
  },
});

export const { clearCart } = cartSlice.actions;
export default cartSlice.reducer;
