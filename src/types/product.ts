import type { MongoDocument } from './common';

export const SIZES = ['S', 'M', 'L', 'XL', 'XXL'] as const;
export type Size = (typeof SIZES)[number];

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Product extends MongoDocument {
  name: string;
  slug: string;
  description: string;
  price: number;
  originalPrice?: number;
  /** ObjectId reference to a Category document. */
  category: string;
  images: string[];
  sizes: Size[];
  colors: ProductColor[];
  stock: number;
  rating: number;
  numReviews: number;
  isFeatured: boolean;
}

export type ProductInput = Omit<Product, keyof MongoDocument | 'slug' | 'rating' | 'numReviews'>;

export type SortOption = 'newest' | 'price-asc' | 'price-desc' | 'name-asc' | 'rating';

export interface ProductQuery {
  category?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: SortOption;
  featured?: boolean;
  limit?: number;
}
