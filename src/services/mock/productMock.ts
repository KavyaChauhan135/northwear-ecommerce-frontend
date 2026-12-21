import type { ApiResponse, Product, ProductInput, ProductQuery } from '@/types';
import { filterProducts } from '@/utils/productFilters';
import { db, delay, fail, nowIso, objectId, ok, persistDb, slugify } from './mockDb';

export const productMock = {
  async getAll(query?: ProductQuery): Promise<ApiResponse<Product[]>> {
    await delay();
    return ok(filterProducts(db.products, query));
  },

  async getById(id: string): Promise<ApiResponse<Product>> {
    await delay(250);
    const product = db.products.find((p) => p._id === id);
    return product ? ok(product) : fail('Product not found', 404);
  },

  async create(input: ProductInput): Promise<ApiResponse<Product>> {
    await delay();
    if (!db.categories.some((c) => c._id === input.category)) fail('Invalid category', 422);
    const timestamp = nowIso();
    const product: Product = {
      ...input,
      _id: objectId(),
      slug: slugify(input.name),
      rating: 0,
      numReviews: 0,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    db.products.unshift(product);
    persistDb();
    return ok(product, 'Product created');
  },

  async update(id: string, input: Partial<ProductInput>): Promise<ApiResponse<Product>> {
    await delay();
    const index = db.products.findIndex((p) => p._id === id);
    if (index === -1) fail('Product not found', 404);
    const current = db.products[index];
    const updated: Product = {
      ...current,
      ...input,
      slug: input.name ? slugify(input.name) : current.slug,
      updatedAt: nowIso(),
    };
    db.products[index] = updated;
    persistDb();
    return ok(updated, 'Product updated');
  },

  async remove(id: string): Promise<ApiResponse<{ _id: string }>> {
    await delay();
    if (!db.products.some((p) => p._id === id)) fail('Product not found', 404);
    db.products = db.products.filter((p) => p._id !== id);
    persistDb();
    return ok({ _id: id }, 'Product deleted');
  },
};
