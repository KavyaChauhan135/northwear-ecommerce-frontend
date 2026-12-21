import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiHeart, FiX } from 'react-icons/fi';
import { ROUTES } from '@/constants';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectCategoryMap, selectWishlistItems } from '@/store/selectors';
import { clearWishlist, removeFromWishlist } from '@/store/slices/wishlistSlice';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useCategories } from '@/hooks/useCategories';
import EmptyState from '@/components/common/EmptyState';
import Button from '@/components/common/Button';
import ProductImage from '@/components/common/ProductImage';
import Price from '@/components/common/Price';

const Wishlist = () => {
  useDocumentTitle('Wishlist');
  useCategories(); // makes sure categories are loaded for the labels
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const items = useAppSelector(selectWishlistItems);
  const categoryMap = useAppSelector(selectCategoryMap);

  if (items.length === 0) {
    return (
      <div className="container-page py-16">
        <EmptyState
          icon={<FiHeart />}
          title="Your wishlist is empty"
          message="Tap the heart on any product to save it for later."
          action={<Button onClick={() => navigate(ROUTES.shop)}>Browse products</Button>}
        />
      </div>
    );
  }

  return (
    <div className="container-page py-8 sm:py-12">
      <div className="mb-8 flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-gray-900">Wishlist</h1>
          <p className="mt-1 text-sm text-gray-500">{items.length} saved items</p>
        </div>
        <button
          onClick={async () => {
            try {
              await dispatch(clearWishlist()).unwrap();
              toast.info('Wishlist cleared');
            } catch (message) {
              toast.error(String(message));
            }
          }}
          className="text-sm text-gray-500 hover:text-red-600"
        >
          Clear all
        </button>
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
        {items.map((item) => (
          <article key={item.productId} className="relative flex flex-col">
            <Link to={ROUTES.product(item.productId)} className="overflow-hidden rounded-lg">
              <ProductImage src={item.image} alt={item.name} className="aspect-[4/5] w-full" />
            </Link>
            <button
              onClick={async () => {
                try {
                  await dispatch(removeFromWishlist(item.productId)).unwrap();
                  toast.info(`${item.name} removed from wishlist`);
                } catch (message) {
                  toast.error(String(message));
                }
              }}
              aria-label={`Remove ${item.name} from wishlist`}
              className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-gray-700 shadow-sm hover:text-red-600"
            >
              <FiX size={16} />
            </button>
            <div className="mt-3 flex flex-1 flex-col gap-1">
              <p className="text-xs uppercase tracking-wide text-gray-500">{categoryMap[item.category]?.name}</p>
              <Link to={ROUTES.product(item.productId)} className="line-clamp-1 text-sm font-medium text-gray-900 hover:text-accent">
                {item.name}
              </Link>
              <Price price={item.price} originalPrice={item.originalPrice} />
              <Button variant="secondary" size="sm" className="mt-3" onClick={() => navigate(ROUTES.product(item.productId))}>
                Choose size
              </Button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

export default Wishlist;
