import type { SortOption } from '@/types';

/** Sort options offered by the shop (values match the API's `sort` parameter). */
export const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'name-asc', label: 'Name: A to Z' },
  { value: 'rating', label: 'Top Rated' },
];

export const isSortOption = (value: string | null): value is SortOption => SORT_OPTIONS.some((o) => o.value === value);
