import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiFilter, FiSearch, FiX } from 'react-icons/fi';
import type { SortOption } from '@/types';
import { useCatalog } from '@/hooks/useCatalog';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { filterProducts, SORT_OPTIONS } from '@/utils/productFilters';
import { formatPrice } from '@/utils/format';
import ProductGrid from '@/components/product/ProductGrid';
import FilterPanel, { type PriceRange } from '@/components/shop/FilterPanel';
import EmptyState from '@/components/common/EmptyState';
import Button from '@/components/common/Button';
import Modal from '@/components/common/Modal';

const toNumber = (value: string | null) => (value && !Number.isNaN(Number(value)) ? Number(value) : undefined);

const Shop = () => {
  const { products, categories, loading, error, reload } = useCatalog();
  const [params, setParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);

  // All filter state lives in the URL so it is shareable and survives refreshes.
  const categorySlug = params.get('category') ?? '';
  const search = params.get('q') ?? '';
  const sort = (params.get('sort') as SortOption | null) ?? 'newest';
  const price: PriceRange = { min: toNumber(params.get('min')), max: toNumber(params.get('max')) };

  const activeCategory = categories.find((c) => c.slug === categorySlug);
  useDocumentTitle(activeCategory?.name ?? 'Shop');

  const updateParams = (changes: Record<string, string | number | undefined>) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([key, value]) =>
      value === undefined || value === '' ? next.delete(key) : next.set(key, String(value)),
    );
    setParams(next, { replace: true });
  };

  const filtered = useMemo(
    () =>
      filterProducts(products, {
        category: activeCategory?._id,
        search,
        sort,
        minPrice: price.min,
        maxPrice: price.max,
      }),
    [products, activeCategory?._id, search, sort, price.min, price.max],
  );

  // Category counts respect the search and price filters but not the category itself.
  const counts = useMemo(() => {
    const base = filterProducts(products, { search, minPrice: price.min, maxPrice: price.max });
    return base.reduce<Record<string, number>>((acc, p) => ({ ...acc, [p.category]: (acc[p.category] ?? 0) + 1 }), {});
  }, [products, search, price.min, price.max]);

  const clearAll = () => setParams({}, { replace: true });

  const chips = [
    activeCategory && { label: activeCategory.name, clear: () => updateParams({ category: undefined }) },
    search && { label: `“${search}”`, clear: () => updateParams({ q: undefined }) },
    (price.min !== undefined || price.max !== undefined) && {
      label: `${price.min !== undefined ? formatPrice(price.min) : '₹0'} – ${price.max !== undefined ? formatPrice(price.max) : 'any'}`,
      clear: () => updateParams({ min: undefined, max: undefined }),
    },
  ].filter(Boolean) as { label: string; clear: () => void }[];

  const filterPanel = (
    <FilterPanel
      categories={categories}
      counts={counts}
      activeCategory={categorySlug}
      price={price}
      onCategoryChange={(slug) => {
        updateParams({ category: slug });
        setFiltersOpen(false);
      }}
      onPriceChange={(range) => {
        updateParams({ min: range.min, max: range.max });
        setFiltersOpen(false);
      }}
      onClear={() => {
        clearAll();
        setFiltersOpen(false);
      }}
    />
  );

  return (
    <div className="container-page py-8 sm:py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-gray-900">{activeCategory?.name ?? 'All products'}</h1>
        <p className="mt-1 text-sm text-gray-500">{activeCategory?.description ?? 'Browse the full collection of jeans, shirts and t-shirts.'}</p>
      </div>

      <div className="flex gap-10">
        <aside className="hidden w-60 shrink-0 lg:block">
          <div className="sticky top-24">{filterPanel}</div>
        </aside>

        <div className="min-w-0 flex-1">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 pb-4">
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="secondary" size="sm" icon={<FiFilter size={14} />} className="lg:hidden" onClick={() => setFiltersOpen(true)}>
                Filters
              </Button>
              <p className="text-sm text-gray-500">{loading ? 'Loading…' : `${filtered.length} products`}</p>
              {chips.map((chip) => (
                <button
                  key={chip.label}
                  onClick={chip.clear}
                  className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700 hover:bg-gray-200"
                >
                  {chip.label} <FiX size={12} />
                </button>
              ))}
            </div>
            <label className="flex items-center gap-2 text-sm text-gray-500">
              Sort by
              <select
                value={sort}
                onChange={(e) => updateParams({ sort: e.target.value === 'newest' ? undefined : e.target.value })}
                className="h-9 rounded-md border border-gray-300 bg-white px-2 text-sm text-gray-900 focus:border-accent focus:outline-none"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </label>
          </div>

          {error ? (
            <EmptyState title="Could not load products" message={error} action={<Button onClick={reload}>Try again</Button>} />
          ) : !loading && filtered.length === 0 ? (
            <EmptyState
              icon={<FiSearch />}
              title="No products found"
              message="Try changing or clearing your filters to see more results."
              action={<Button variant="secondary" onClick={clearAll}>Clear filters</Button>}
            />
          ) : (
            <ProductGrid products={filtered} loading={loading} columns={3} skeletonCount={9} />
          )}
        </div>
      </div>

      <Modal open={filtersOpen} title="Filters" onClose={() => setFiltersOpen(false)} size="sm">
        {filterPanel}
      </Modal>
    </div>
  );
};

export default Shop;
