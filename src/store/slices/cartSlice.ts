import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { CartItem, Product, ProductColor, Size } from '@/types';
import { logoutUser } from './authSlice';

export interface CartState {
  items: CartItem[];
}

export const initialCartState: CartState = { items: [] };

export const cartLineId = (productId: string, size: Size, color: ProductColor) => `${productId}-${size}-${color.name}`;

interface AddToCartPayload {
  product: Product;
  size: Size;
  color: ProductColor;
  quantity?: number;
}

const clamp = (value: number, max: number) => Math.max(1, Math.min(value, Math.max(max, 1)));

const cartSlice = createSlice({
  name: 'cart',
  initialState: initialCartState,
  reducers: {
    addToCart: (state, action: PayloadAction<AddToCartPayload>) => {
      const { product, size, color, quantity = 1 } = action.payload;
      const id = cartLineId(product._id, size, color);
      const existing = state.items.find((item) => item.id === id);
      if (existing) {
        existing.quantity = clamp(existing.quantity + quantity, product.stock);
      } else {
        state.items.push({
          id,
          productId: product._id,
          name: product.name,
          image: product.images[0] ?? '',
          price: product.price,
          size,
          color,
          quantity: clamp(quantity, product.stock),
          stock: product.stock,
        });
      }
    },
    updateQuantity: (state, action: PayloadAction<{ id: string; quantity: number }>) => {
      const item = state.items.find((i) => i.id === action.payload.id);
      if (item) item.quantity = clamp(action.payload.quantity, item.stock);
    },
    removeFromCart: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((i) => i.id !== action.payload);
    },
    clearCart: () => initialCartState,
  },
  extraReducers: (builder) => {
    builder.addCase(logoutUser.fulfilled, () => initialCartState);
  },
});

export const { addToCart, updateQuantity, removeFromCart, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
