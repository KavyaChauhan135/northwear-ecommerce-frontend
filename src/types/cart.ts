import type { Size, ProductColor } from './product';

export interface CartItem {
  /** Unique line key: productId + size + colour. */
  id: string;
  productId: string;
  name: string;
  image: string;
  price: number;
  size: Size;
  color: ProductColor;
  quantity: number;
  stock: number;
}

export interface WishlistItem {
  productId: string;
  name: string;
  image: string;
  price: number;
  originalPrice?: number;
  category: string;
  addedAt: string;
}

/** Body for POST /cart/items and the entries of POST /cart/merge. */
export interface CartItemPayload {
  productId: string;
  size: Size;
  color: ProductColor;
  quantity: number;
}
