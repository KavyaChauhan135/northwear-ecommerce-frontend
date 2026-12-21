import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchCategories } from '@/store/slices/categorySlice';
import { fetchProducts } from '@/store/slices/productSlice';

/** Loads products and categories once (if not already loaded) and exposes their state. */
export const useCatalog = () => {
  const dispatch = useAppDispatch();
  const products = useAppSelector((s) => s.products);
  const categories = useAppSelector((s) => s.categories);

  useEffect(() => {
    if (products.status === 'idle') dispatch(fetchProducts());
  }, [dispatch, products.status]);

  useEffect(() => {
    if (categories.status === 'idle') dispatch(fetchCategories());
  }, [dispatch, categories.status]);

  return {
    products: products.items,
    categories: categories.items,
    loading: products.status === 'loading' || products.status === 'idle',
    error: products.error,
    reload: () => dispatch(fetchProducts()),
  };
};
