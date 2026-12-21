import { useEffect, useState, type FormEvent } from 'react';
import type { Category } from '@/types';

export interface PriceRange {
  min?: number;
  max?: number;
}

interface FilterPanelProps {
  categories: Category[];
  counts: Record<string, number>;
  activeCategory: string;
  price: PriceRange;
  onCategoryChange: (slug: string) => void;
  onPriceChange: (range: PriceRange) => void;
  onClear: () => void;
}

const PRICE_PRESETS: { label: string; range: PriceRange }[] = [
  { label: 'Under ₹1,000', range: { max: 999 } },
  { label: '₹1,000 – ₹2,000', range: { min: 1000, max: 2000 } },
  { label: '₹2,000 – ₹3,000', range: { min: 2000, max: 3000 } },
  { label: 'Over ₹3,000', range: { min: 3000 } },
];

const FilterPanel = ({ categories, counts, activeCategory, price, onCategoryChange, onPriceChange, onClear }: FilterPanelProps) => {
  const [minInput, setMinInput] = useState(price.min?.toString() ?? '');
  const [maxInput, setMaxInput] = useState(price.max?.toString() ?? '');

  // Keep inputs in sync when the URL changes (e.g. presets / clear).
  useEffect(() => {
    setMinInput(price.min?.toString() ?? '');
    setMaxInput(price.max?.toString() ?? '');
  }, [price.min, price.max]);

  const applyPrice = (e: FormEvent) => {
    e.preventDefault();
    const min = minInput ? Number(minInput) : undefined;
    const max = maxInput ? Number(maxInput) : undefined;
    onPriceChange(min !== undefined && max !== undefined && min > max ? { min: max, max: min } : { min, max });
  };

  const totalCount = Object.values(counts).reduce((a, b) => a + b, 0);
  const itemClass = (active: boolean) =>
    `flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm transition-colors ${
      active ? 'bg-gray-900 text-white' : 'text-gray-700 hover:bg-gray-100'
    }`;

  return (
    <div className="space-y-8">
      <section>
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-500">Category</h3>
        <ul className="space-y-1">
          <li>
            <button className={itemClass(!activeCategory)} onClick={() => onCategoryChange('')}>
              <span>All products</span>
              <span className="text-xs opacity-70">{totalCount}</span>
            </button>
          </li>
          {categories.map((category) => (
            <li key={category._id}>
              <button className={itemClass(activeCategory === category.slug)} onClick={() => onCategoryChange(category.slug)}>
                <span>{category.name}</span>
                <span className="text-xs opacity-70">{counts[category._id] ?? 0}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-500">Price</h3>
        <div className="space-y-1">
          {PRICE_PRESETS.map(({ label, range }) => {
            const active = price.min === range.min && price.max === range.max;
            return (
              <button key={label} className={itemClass(active)} onClick={() => onPriceChange(active ? {} : range)}>
                {label}
              </button>
            );
          })}
        </div>
        <form onSubmit={applyPrice} className="mt-4 flex items-center gap-2">
          <input
            type="number"
            min={0}
            inputMode="numeric"
            placeholder="Min"
            aria-label="Minimum price"
            value={minInput}
            onChange={(e) => setMinInput(e.target.value)}
            className="h-9 w-full rounded-md border border-gray-300 px-2 text-sm focus:border-accent focus:outline-none"
          />
          <span className="text-gray-400">–</span>
          <input
            type="number"
            min={0}
            inputMode="numeric"
            placeholder="Max"
            aria-label="Maximum price"
            value={maxInput}
            onChange={(e) => setMaxInput(e.target.value)}
            className="h-9 w-full rounded-md border border-gray-300 px-2 text-sm focus:border-accent focus:outline-none"
          />
          <button type="submit" className="h-9 shrink-0 rounded-md bg-gray-900 px-3 text-sm font-medium text-white hover:bg-gray-800">
            Go
          </button>
        </form>
      </section>

      <button onClick={onClear} className="text-sm font-medium text-accent hover:underline">
        Clear all filters
      </button>
    </div>
  );
};

export default FilterPanel;
