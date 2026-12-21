import type { MongoDocument } from './common';

export interface Category extends MongoDocument {
  name: string;
  slug: string;
  description: string;
  image: string;
}

export type CategoryInput = Pick<Category, 'name' | 'description' | 'image'>;
