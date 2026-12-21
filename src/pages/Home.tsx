import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiRefreshCw, FiShield, FiTruck } from 'react-icons/fi';
import { ROUTES } from '@/constants';
import { useCategories } from '@/hooks/useCategories';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchFeaturedProducts, fetchLatestProducts } from '@/store/slices/productSlice';
import { unsplash } from '@/utils/image';
import ProductGrid from '@/components/product/ProductGrid';
import CategoryCard from '@/components/product/CategoryCard';
import SectionHeader from '@/components/common/SectionHeader';
import ProductImage from '@/components/common/ProductImage';

const PERKS = [
  { icon: FiTruck, title: 'Free shipping', text: 'On all orders over ₹1,999' },
  { icon: FiRefreshCw, title: 'Easy returns', text: '30 days, no questions asked' },
  { icon: FiShield, title: 'Secure checkout', text: 'Your data is always protected' },
];

const Home = () => {
  useDocumentTitle();
  const dispatch = useAppDispatch();
  const { categories } = useCategories();
  const featured = useAppSelector((s) => s.products.featured);
  const latest = useAppSelector((s) => s.products.latest);

  useEffect(() => {
    dispatch(fetchFeaturedProducts());
    dispatch(fetchLatestProducts());
  }, [dispatch]);

  const isLoading = (c: { items: unknown[]; status: string }) => c.items.length === 0 && c.status !== 'failed';

  return (
    <>
      {/* Hero */}
      <section className="border-b border-gray-200 bg-gray-50">
        <div className="container-page grid items-center gap-10 py-12 md:grid-cols-2 md:py-20">
          <div>
            <p className="text-sm font-medium uppercase tracking-wider text-accent">New season essentials</p>
            <h1 className="mt-3 text-4xl font-bold leading-tight tracking-tight text-gray-900 sm:text-5xl">
              Everyday clothing,
              <br />
              made simple.
            </h1>
            <p className="mt-5 max-w-md text-base text-gray-600">
              Well-cut jeans, crisp shirts and soft t-shirts. Built from quality fabrics to look good and last longer.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to={ROUTES.shop} className="inline-flex h-12 items-center rounded-md bg-gray-900 px-6 text-sm font-medium text-white hover:bg-gray-800">
                Shop now
              </Link>
              <a href="#latest" className="inline-flex h-12 items-center rounded-md border border-gray-300 bg-white px-6 text-sm font-medium text-gray-900 hover:border-gray-900">
                New arrivals
              </a>
            </div>
          </div>
          <div className="overflow-hidden rounded-lg">
            <ProductImage
              src={unsplash('1490114538077-0a7f8cb49891', 1200)}
              alt="Man wearing a casual shirt and jeans"
              loading="eager"
              className="aspect-[4/3] w-full md:aspect-[5/4]"
            />
          </div>
        </div>
      </section>

      {/* Perks */}
      <section className="border-b border-gray-200">
        <div className="container-page grid gap-6 py-8 sm:grid-cols-3">
          {PERKS.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-center gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
                <Icon size={18} />
              </span>
              <div>
                <p className="text-sm font-semibold text-gray-900">{title}</p>
                <p className="text-sm text-gray-500">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="container-page py-16">
        <SectionHeader title="Shop by category" subtitle="Find exactly what you are looking for" linkTo={ROUTES.shop} />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <CategoryCard key={category._id} category={category} productCount={category.productCount ?? 0} />
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="container-page pb-16">
        <SectionHeader title="Featured products" subtitle="Our most loved pieces" linkTo={ROUTES.shop} />
        <ProductGrid products={featured.items} loading={isLoading(featured)} skeletonCount={4} />
      </section>

      {/* Banner */}
      <section className="container-page pb-16">
        <div className="flex flex-col items-start justify-between gap-6 rounded-lg bg-gray-900 px-6 py-10 sm:flex-row sm:items-center sm:px-10">
          <div>
            <h2 className="text-2xl font-semibold text-white">Up to 20% off selected styles</h2>
            <p className="mt-2 text-sm text-gray-400">Limited time. While stocks last.</p>
          </div>
          <Link to={`${ROUTES.shop}?sort=price-asc`} className="inline-flex h-11 shrink-0 items-center rounded-md bg-white px-6 text-sm font-medium text-gray-900 hover:bg-gray-100">
            Shop the offers
          </Link>
        </div>
      </section>

      {/* Latest */}
      <section id="latest" className="container-page scroll-mt-20">
        <SectionHeader title="Latest arrivals" subtitle="Fresh additions to the collection" linkTo={`${ROUTES.shop}?sort=newest`} />
        <ProductGrid products={latest.items} loading={isLoading(latest)} />
      </section>
    </>
  );
};

export default Home;
