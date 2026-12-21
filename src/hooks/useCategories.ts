import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchCategories } from '@/store/slices/categorySlice';

/** Loads categories once (if not already loaded) and returns them. */
export const useCategories = () => {
  const dispatch = useAppDispatch();
  const { items, status } = useAppSelector((s) => s.categories);

  useEffect(() => {
    if (status === 'idle') dispatch(fetchCategories());
  }, [dispatch, status]);

  return { categories: items, loading: status === 'idle' || status === 'loading' };
};
