import type { MongoDocument } from './common';
import type { PageQuery, PaginatedResponse } from './api';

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

export type ProductInput = Omit<Product, keyof MongoDocument | 'slug' | 'rating' | 'numReviews' | 'originalPrice'> & {
  /** `null` removes an existing discount. */
  originalPrice?: number | null;
};

export type SortOption = 'newest' | 'price-asc' | 'price-desc' | 'name-asc' | 'rating';

export interface ProductQuery extends PageQuery {
  /** Category _id or slug. */
  category?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: SortOption;
  featured?: boolean;
  inStock?: boolean;
}

interface ProductFacets {
  /** Product counts per category _id for the current search/price filters. */
  categories: Record<string, number>;
}

export interface ProductListResponse extends PaginatedResponse<Product> {
  facets: ProductFacets;
}
