import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { FiHeart, FiMenu, FiSearch, FiShoppingBag, FiX } from 'react-icons/fi';
import { APP_NAME, ROUTES } from '@/constants';
import { useAppSelector } from '@/store/hooks';
import { selectCartCount, selectCategories, selectIsAdmin, selectWishlistItems } from '@/store/selectors';
import SearchBar from './SearchBar';
import UserMenu from './UserMenu';

const CountBadge = ({ count }: { count: number }) =>
  count > 0 ? (
    <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-accent px-1 text-[10px] font-semibold text-white">
      {count > 99 ? '99+' : count}
    </span>
  ) : null;

const Navbar = () => {
  const cartCount = useAppSelector(selectCartCount);
  const wishlistCount = useAppSelector(selectWishlistItems).length;
  const categories = useAppSelector(selectCategories);
  const isAdmin = useAppSelector(selectIsAdmin);
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const activeCategory = new URLSearchParams(location.search).get('category');
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors ${isActive ? 'text-gray-900' : 'text-gray-500 hover:text-gray-900'}`;
  const categoryClass = (slug: string) =>
    `text-sm font-medium transition-colors ${
      location.pathname === ROUTES.shop && activeCategory === slug ? 'text-gray-900' : 'text-gray-500 hover:text-gray-900'
    }`;
  const iconBtn = 'relative flex h-10 w-10 items-center justify-center rounded-md text-gray-700 hover:bg-gray-100 hover:text-gray-900';
  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="sticky top-0 z-30 border-b border-gray-200 bg-white">
      <div className="container-page flex h-16 items-center gap-4">
        <button className={`${iconBtn} lg:hidden`} onClick={() => setMenuOpen((v) => !v)} aria-label="Toggle menu" aria-expanded={menuOpen}>
          {menuOpen ? <FiX size={20} /> : <FiMenu size={20} />}
        </button>

        <Link to={ROUTES.home} className="text-lg font-bold tracking-tight text-gray-900" onClick={closeMenu}>
          {APP_NAME.toUpperCase()}
        </Link>

        <nav className="ml-6 hidden items-center gap-6 lg:flex" aria-label="Main">
          <NavLink to={ROUTES.home} end className={linkClass}>Home</NavLink>
          <NavLink to={ROUTES.shop} end className={({ isActive }) => linkClass({ isActive: isActive && !activeCategory })}>
            Shop
          </NavLink>
          {categories.map((c) => (
            <Link key={c._id} to={`${ROUTES.shop}?category=${c.slug}`} className={categoryClass(c.slug)}>
              {c.name}
            </Link>
          ))}
        </nav>

        <div className="ml-auto hidden w-full max-w-xs md:block">
          <SearchBar />
        </div>

        <div className="ml-auto flex items-center gap-1 md:ml-2">
          <button className={`${iconBtn} md:hidden`} onClick={() => setSearchOpen((v) => !v)} aria-label="Search">
            <FiSearch size={19} />
          </button>
          <Link to={ROUTES.wishlist} className={iconBtn} aria-label={`Wishlist (${wishlistCount})`}>
            <FiHeart size={19} />
            <CountBadge count={wishlistCount} />
          </Link>
          <Link to={ROUTES.cart} className={iconBtn} aria-label={`Cart (${cartCount})`}>
            <FiShoppingBag size={19} />
            <CountBadge count={cartCount} />
          </Link>
          <UserMenu />
        </div>
      </div>

      {searchOpen && (
        <div className="container-page border-t border-gray-100 py-3 md:hidden">
          <SearchBar autoFocus onSubmitted={() => setSearchOpen(false)} />
        </div>
      )}

      {menuOpen && (
        <nav className="border-t border-gray-200 bg-white lg:hidden" aria-label="Mobile">
          <div className="container-page flex flex-col py-2">
            {[
              { to: ROUTES.home, label: 'Home' },
              { to: ROUTES.shop, label: 'Shop all' },
              ...categories.map((c) => ({ to: `${ROUTES.shop}?category=${c.slug}`, label: c.name })),
              { to: ROUTES.wishlist, label: 'Wishlist' },
              { to: ROUTES.cart, label: 'Cart' },
              ...(isAdmin ? [{ to: ROUTES.admin, label: 'Admin dashboard' }] : []),
            ].map((item) => (
              <Link key={item.to} to={item.to} onClick={closeMenu} className="border-b border-gray-100 py-3 text-sm font-medium text-gray-700 last:border-0">
                {item.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
};

export default Navbar;
