import type { Product, ProductQuery, SortOption } from '@/types';

export const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'name-asc', label: 'Name: A to Z' },
  { value: 'rating', label: 'Top Rated' },
];

export const sortProducts = (list: Product[], sort: SortOption = 'newest'): Product[] => {
  const sorted = [...list];
  switch (sort) {
    case 'price-asc': return sorted.sort((a, b) => a.price - b.price);
    case 'price-desc': return sorted.sort((a, b) => b.price - a.price);
    case 'name-asc': return sorted.sort((a, b) => a.name.localeCompare(b.name));
    case 'rating': return sorted.sort((a, b) => b.rating - a.rating);
    default: return sorted.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  }
};

/**
 * Applies a ProductQuery to a list. Used by the mock API (server-side filtering
 * in the future backend) and by the Shop page for instant client-side filtering.
 * `query.category` is a category _id.
 */
export const filterProducts = (list: Product[], query: ProductQuery = {}): Product[] => {
  const search = query.search?.trim().toLowerCase();
  const result = list.filter((product) => {
    if (query.category && product.category !== query.category) return false;
    if (query.featured && !product.isFeatured) return false;
    if (query.minPrice !== undefined && product.price < query.minPrice) return false;
    if (query.maxPrice !== undefined && product.price > query.maxPrice) return false;
    if (search && !`${product.name} ${product.description}`.toLowerCase().includes(search)) return false;
    return true;
  });
  const sorted = sortProducts(result, query.sort);
  return query.limit ? sorted.slice(0, query.limit) : sorted;
};
