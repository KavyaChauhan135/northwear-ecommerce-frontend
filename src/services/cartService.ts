import api from '@/api/axiosInstance';
import { ENDPOINTS } from '@/api/endpoints';
import type { ApiResponse, CartItem, CartItemPayload } from '@/types';

/** Server-side cart of the logged-in user. Every call returns the full, updated cart. */
export const cartService = {
  get: async () => (await api.get<ApiResponse<CartItem[]>>(ENDPOINTS.cart.root)).data,
  addItem: async (item: CartItemPayload) => (await api.post<ApiResponse<CartItem[]>>(ENDPOINTS.cart.items, item)).data,
  updateItem: async (itemId: string, quantity: number) =>
    (await api.patch<ApiResponse<CartItem[]>>(ENDPOINTS.cart.item(itemId), { quantity })).data,
  removeItem: async (itemId: string) => (await api.delete<ApiResponse<CartItem[]>>(ENDPOINTS.cart.item(itemId))).data,
  clear: async () => (await api.delete<ApiResponse<CartItem[]>>(ENDPOINTS.cart.root)).data,
  /** Merges the guest cart (localStorage) into the account after login. */
  merge: async (items: CartItemPayload[]) => (await api.post<ApiResponse<CartItem[]>>(ENDPOINTS.cart.merge, { items })).data,
};
