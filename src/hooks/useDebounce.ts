import { useEffect, useState } from 'react';

/** Returns `value` after it has stopped changing for `delay` ms (used for search inputs). */
export const useDebounce = <T,>(value: T, delay = 350): T => {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
};
