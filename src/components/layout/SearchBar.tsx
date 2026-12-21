import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { FiSearch } from 'react-icons/fi';
import { ROUTES } from '@/constants';

interface SearchBarProps {
  onSubmitted?: () => void;
  autoFocus?: boolean;
}

/** Submits to /shop?q=… so search works from any page. */
const SearchBar = ({ onSubmitted, autoFocus }: SearchBarProps) => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') ?? '');

  useEffect(() => setQuery(params.get('q') ?? ''), [params]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next = new URLSearchParams(params);
    if (query.trim()) next.set('q', query.trim());
    else next.delete('q');
    navigate(`${ROUTES.shop}?${next.toString()}`);
    onSubmitted?.();
  };

  return (
    <form onSubmit={submit} role="search" className="relative w-full">
      <FiSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
      <input
        type="search"
        value={query}
        autoFocus={autoFocus}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search products…"
        aria-label="Search products"
        className="h-10 w-full rounded-md border border-gray-200 bg-gray-50 pl-9 pr-3 text-sm placeholder:text-gray-400 focus:border-accent focus:bg-white focus:outline-none"
      />
    </form>
  );
};

export default SearchBar;
