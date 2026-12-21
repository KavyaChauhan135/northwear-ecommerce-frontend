import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { ROUTES } from '@/constants';
import type { Product } from '@/types';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectIsAuthenticated, selectWishlistIds } from '@/store/selectors';
import { addToWishlist, fetchWishlist, removeFromWishlist } from '@/store/slices/wishlistSlice';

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
    async (product: Product) => {
      if (!isAuthenticated) {
        toast.info('Please log in to save items to your wishlist');
        navigate(ROUTES.login, { state: { from: location } });
        return;
      }
      const removing = ids.has(product._id);
      try {
        if (removing) {
          await dispatch(removeFromWishlist(product._id)).unwrap();
          toast.info(`${product.name} removed from wishlist`);
        } else {
          await dispatch(addToWishlist(product)).unwrap();
          toast.success(`${product.name} added to wishlist`);
        }
      } catch (message) {
        toast.error(String(message));
        dispatch(fetchWishlist()); // restore the real state after a failed optimistic update
      }
    },
    [dispatch, ids, isAuthenticated, navigate, location],
  );

  return { isInWishlist, toggleWishlist };
};
