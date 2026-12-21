import type { ApiResponse, Category, CategoryInput } from '@/types';
import { db, delay, fail, nowIso, objectId, ok, persistDb, slugify } from './mockDb';

const assertUniqueName = (name: string, ignoreId?: string) => {
  const slug = slugify(name);
  if (db.categories.some((c) => c.slug === slug && c._id !== ignoreId)) fail('A category with this name already exists', 409);
};

export const categoryMock = {
  async getAll(): Promise<ApiResponse<Category[]>> {
    await delay(200);
    return ok(db.categories);
  },

  async create(input: CategoryInput): Promise<ApiResponse<Category>> {
    await delay();
    assertUniqueName(input.name);
    const timestamp = nowIso();
    const category: Category = { ...input, _id: objectId(), slug: slugify(input.name), createdAt: timestamp, updatedAt: timestamp };
    db.categories.push(category);
    persistDb();
    return ok(category, 'Category created');
  },

  async update(id: string, input: Partial<CategoryInput>): Promise<ApiResponse<Category>> {
    await delay();
    const index = db.categories.findIndex((c) => c._id === id);
    if (index === -1) fail('Category not found', 404);
    if (input.name) assertUniqueName(input.name, id);
    const current = db.categories[index];
    const updated: Category = {
      ...current,
      ...input,
      slug: input.name ? slugify(input.name) : current.slug,
      updatedAt: nowIso(),
    };
    db.categories[index] = updated;
    persistDb();
    return ok(updated, 'Category updated');
  },

  async remove(id: string): Promise<ApiResponse<{ _id: string }>> {
    await delay();
    if (!db.categories.some((c) => c._id === id)) fail('Category not found', 404);
    const inUse = db.products.filter((p) => p.category === id).length;
    if (inUse > 0) fail(`Cannot delete: ${inUse} product(s) still use this category`, 409);
    db.categories = db.categories.filter((c) => c._id !== id);
    persistDb();
    return ok({ _id: id }, 'Category deleted');
  },
};
