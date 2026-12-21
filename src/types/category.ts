import type { MongoDocument } from './common';

export interface Category extends MongoDocument {
  name: string;
  slug: string;
  description: string;
  image: string;
  /** Number of products in the category (computed by the API). */
  productCount?: number;
}

export type CategoryInput = Pick<Category, 'name' | 'description' | 'image'>;
