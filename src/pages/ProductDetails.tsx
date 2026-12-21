import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaHeart, FaRegHeart } from 'react-icons/fa';
import { FiCheck, FiChevronRight, FiRefreshCw, FiShoppingBag, FiTruck } from 'react-icons/fi';
import type { Product, ProductColor, Size } from '@/types';
import { ROUTES } from '@/constants';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectCategoryMap } from '@/store/selectors';
import { fetchProductById, fetchRelatedProducts } from '@/store/slices/productSlice';
import { addToCart } from '@/store/slices/cartSlice';
import { useWishlist } from '@/hooks/useWishlist';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { PageLoader } from '@/components/common/Spinner';
import EmptyState from '@/components/common/EmptyState';
import ProductImage from '@/components/common/ProductImage';
import Price from '@/components/common/Price';
import Rating from '@/components/common/Rating';
import QuantitySelector from '@/components/common/QuantitySelector';
import Button from '@/components/common/Button';
import ProductGrid from '@/components/product/ProductGrid';
import { ColorPicker, SizePicker } from '@/components/product/OptionPickers';

const ProductDetails = () => {
  const { id = '' } = useParams();
  const dispatch = useAppDispatch();
  const { selected, detailStatus, error } = useAppSelector((s) => s.products);
  const related = useAppSelector((s) => s.products.related.items);

  useEffect(() => {
    dispatch(fetchProductById(id));
  }, [dispatch, id]);

  // The route param can be an _id or a slug.
  const product = selected && (selected._id === id || selected.slug === id) ? selected : null;

  useEffect(() => {
    if (product) dispatch(fetchRelatedProducts(product));
    // re-run only when a different product is shown
  }, [dispatch, product?._id]);

  if (!product && detailStatus === 'failed') {
    return (
      <div className="container-page py-16">
        <EmptyState
          title="Product not found"
          message={error ?? 'This product may have been removed.'}
          action={<Link to={ROUTES.shop} className="text-sm font-medium text-accent hover:underline">Back to shop</Link>}
        />
      </div>
    );
  }
  if (!product) return <PageLoader />;

  return (
    <div className="container-page py-8 sm:py-12">
      {/* key resets selections when navigating between products */}
      <ProductView key={product._id} product={product} />
      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="mb-8 text-2xl font-semibold tracking-tight text-gray-900">You may also like</h2>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  );
};

const ProductView = ({ product }: { product: Product }) => {
  useDocumentTitle(product.name);
  const dispatch = useAppDispatch();
  const category = useAppSelector(selectCategoryMap)[product.category];
  const { isInWishlist, toggleWishlist } = useWishlist();
  const wished = isInWishlist(product._id);

  const [activeImage, setActiveImage] = useState(0);
  const [size, setSize] = useState<Size | null>(null);
  const [color, setColor] = useState<ProductColor | null>(product.colors[0] ?? null);
  const [quantity, setQuantity] = useState(1);
  const [sizeError, setSizeError] = useState(false);

  const outOfStock = product.stock === 0;

  const adding = useAppSelector((s) => s.cart.syncing);

  const handleAddToCart = async () => {
    if (!size) {
      setSizeError(true);
      toast.warn('Please select a size');
      return;
    }
    if (!color) {
      toast.warn('Please select a colour');
      return;
    }
    try {
      await dispatch(addToCart({ product, size, color, quantity })).unwrap();
      toast.success(`${product.name} (${size}, ${color.name}) added to cart`);
    } catch (message) {
      toast.error(String(message));
    }
  };

  return (
    <>
      <nav className="mb-6 flex items-center gap-1 text-sm text-gray-500" aria-label="Breadcrumb">
        <Link to={ROUTES.home} className="hover:text-gray-900">Home</Link>
        <FiChevronRight size={14} />
        <Link to={ROUTES.shop} className="hover:text-gray-900">Shop</Link>
        {category && (
          <>
            <FiChevronRight size={14} />
            <Link to={`${ROUTES.shop}?category=${category.slug}`} className="hover:text-gray-900">{category.name}</Link>
          </>
        )}
        <FiChevronRight size={14} />
        <span className="truncate text-gray-900">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        {/* Gallery */}
        <div className="flex flex-col-reverse gap-4 sm:flex-row">
          <div className="flex gap-3 sm:flex-col">
            {product.images.map((src, index) => (
              <button
                key={src + index}
                onClick={() => setActiveImage(index)}
                aria-label={`View image ${index + 1}`}
                className={`overflow-hidden rounded-md border-2 ${activeImage === index ? 'border-gray-900' : 'border-transparent'}`}
              >
                <ProductImage src={src} alt="" className="h-20 w-16 sm:h-24 sm:w-20" />
              </button>
            ))}
          </div>
          <div className="flex-1 overflow-hidden rounded-lg">
            <ProductImage src={product.images[activeImage]} alt={product.name} loading="eager" className="aspect-[4/5] w-full" />
          </div>
        </div>

        {/* Info */}
        <div>
          <p className="text-sm uppercase tracking-wide text-gray-500">{category?.name}</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-gray-900">{product.name}</h1>
          <div className="mt-3">
            <Rating value={product.rating} count={product.numReviews} />
          </div>
          <div className="mt-5">
            <Price price={product.price} originalPrice={product.originalPrice} size="lg" />
            <p className="mt-1 text-xs text-gray-500">Inclusive of all taxes</p>
          </div>

          <p className="mt-6 leading-relaxed text-gray-600">{product.description}</p>

          <div className="mt-8 space-y-6">
            <div>
              <p className="mb-3 text-sm font-medium text-gray-900">
                Colour: <span className="font-normal text-gray-500">{color?.name}</span>
              </p>
              <ColorPicker colors={product.colors} value={color} onChange={setColor} />
            </div>
            <div>
              <p className={`mb-3 text-sm font-medium ${sizeError ? 'text-red-600' : 'text-gray-900'}`}>
                Size {sizeError && <span className="font-normal">— please select a size</span>}
              </p>
              <SizePicker
                available={product.sizes}
                value={size}
                onChange={(s) => {
                  setSize(s);
                  setSizeError(false);
                }}
              />
            </div>
            <div>
              <p className="mb-3 text-sm font-medium text-gray-900">Quantity</p>
              <div className="flex items-center gap-4">
                <QuantitySelector value={quantity} max={Math.max(product.stock, 1)} onChange={setQuantity} />
                <span className={`text-sm ${outOfStock ? 'text-red-600' : product.stock < 10 ? 'text-amber-600' : 'text-gray-500'}`}>
                  {outOfStock ? 'Out of stock' : product.stock < 10 ? `Only ${product.stock} left` : 'In stock'}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-8 flex gap-3">
            <Button
              size="lg"
              fullWidth
              icon={<FiShoppingBag size={18} />}
              disabled={outOfStock}
              loading={adding}
              onClick={handleAddToCart}
            >
              {outOfStock ? 'Out of stock' : 'Add to cart'}
            </Button>
            <Button
              size="lg"
              variant="secondary"
              onClick={() => toggleWishlist(product)}
              aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
              aria-pressed={wished}
              className="w-14 shrink-0 px-0"
            >
              {wished ? <FaHeart className="text-accent" size={18} /> : <FaRegHeart size={18} />}
            </Button>
          </div>

          <ul className="mt-8 space-y-3 border-t border-gray-200 pt-6 text-sm text-gray-600">
            <li className="flex items-center gap-3"><FiTruck size={16} /> Free shipping on orders over ₹1,999</li>
            <li className="flex items-center gap-3"><FiRefreshCw size={16} /> Free 30-day returns and exchanges</li>
            <li className="flex items-center gap-3"><FiCheck size={16} /> Available sizes: {product.sizes.join(', ')}</li>
          </ul>
        </div>
      </div>
    </>
  );
};

export default ProductDetails;
