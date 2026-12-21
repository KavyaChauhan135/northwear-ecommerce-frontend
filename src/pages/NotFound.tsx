import { Link } from 'react-router-dom';
import { ROUTES } from '@/constants';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

const NotFound = () => {
  useDocumentTitle('Page not found');
  return (
    <div className="container-page flex flex-col items-center py-24 text-center">
      <p className="text-sm font-semibold text-accent">404</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-gray-900">Page not found</h1>
      <p className="mt-3 text-gray-500">Sorry, we couldn&apos;t find the page you&apos;re looking for.</p>
      <Link
        to={ROUTES.home}
        className="mt-8 inline-flex h-11 items-center rounded-md bg-gray-900 px-5 text-sm font-medium text-white hover:bg-gray-800"
      >
        Back to home
      </Link>
    </div>
  );
};

export default NotFound;
