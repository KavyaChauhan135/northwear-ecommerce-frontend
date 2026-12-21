import { Link } from 'react-router-dom';
import { FiFacebook, FiInstagram, FiTwitter } from 'react-icons/fi';
import { APP_NAME, ROUTES } from '@/constants';
import { useAppSelector } from '@/store/hooks';
import { selectCategories } from '@/store/selectors';

const Footer = () => {
  const categories = useAppSelector(selectCategories);
  const heading = 'mb-4 text-xs font-semibold uppercase tracking-wider text-gray-900';
  const link = 'text-sm text-gray-500 hover:text-gray-900';

  return (
    <footer className="mt-20 border-t border-gray-200 bg-gray-50">
      <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-lg font-bold tracking-tight text-gray-900">{APP_NAME.toUpperCase()}</p>
          <p className="mt-3 max-w-xs text-sm text-gray-500">Simple, well-made essentials for men. Designed to be worn every day.</p>
          <div className="mt-4 flex gap-3 text-gray-500">
            <a href="#" aria-label="Instagram" className="hover:text-gray-900"><FiInstagram size={18} /></a>
            <a href="#" aria-label="Facebook" className="hover:text-gray-900"><FiFacebook size={18} /></a>
            <a href="#" aria-label="Twitter" className="hover:text-gray-900"><FiTwitter size={18} /></a>
          </div>
        </div>
        <div>
          <p className={heading}>Shop</p>
          <ul className="space-y-2.5">
            <li><Link to={ROUTES.shop} className={link}>All products</Link></li>
            {categories.map((c) => (
              <li key={c._id}><Link to={`${ROUTES.shop}?category=${c.slug}`} className={link}>{c.name}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <p className={heading}>Account</p>
          <ul className="space-y-2.5">
            <li><Link to={ROUTES.account} className={link}>My account</Link></li>
            <li><Link to={ROUTES.wishlist} className={link}>Wishlist</Link></li>
            <li><Link to={ROUTES.cart} className={link}>Cart</Link></li>
          </ul>
        </div>
        <div>
          <p className={heading}>Help</p>
          <ul className="space-y-2.5 text-sm text-gray-500">
            <li>Free shipping over ₹1,999</li>
            <li>30-day easy returns</li>
            <li>support@northwear.com</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-gray-200">
        <p className="container-page py-5 text-xs text-gray-500">© {new Date().getFullYear()} {APP_NAME}. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
