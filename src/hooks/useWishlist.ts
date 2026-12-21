import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { ROUTES } from '@/constants';
import type { Product } from '@/types';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectIsAuthenticated, selectWishlistIds } from '@/store/selectors';
import { addToWishlist, removeFromWishlist, toWishlistItem } from '@/store/slices/wishlistSlice';

/**
 * Wishlist toggle with toast feedback, shared by cards and the details page.
 * The wishlist belongs to an account, so guests are sent to the login page.
 */
export const useWishlist = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const ids = useAppSelector(selectWishlistIds);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  const isInWishlist = useCallback((productId: string) => ids.has(productId), [ids]);

  const toggleWishlist = useCallback(
    (product: Product) => {
      if (!isAuthenticated) {
        toast.info('Please log in to save items to your wishlist');
        navigate(ROUTES.login, { state: { from: location } });
        return;
      }
      if (ids.has(product._id)) {
        dispatch(removeFromWishlist(product._id));
        toast.info(`${product.name} removed from wishlist`);
      } else {
        dispatch(addToWishlist(toWishlistItem(product)));
        toast.success(`${product.name} added to wishlist`);
      }
    },
    [dispatch, ids, isAuthenticated, navigate, location],
  );

  return { isInWishlist, toggleWishlist };
};
