import { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import AppRoutes from '@/routes/AppRoutes';
import ScrollToTop from '@/components/common/ScrollToTop';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { refreshSession } from '@/store/slices/authSlice';
import { fetchCategories } from '@/store/slices/categorySlice';

const App = () => {
  const dispatch = useAppDispatch();
  const hasToken = useAppSelector((s) => Boolean(s.auth.token));

  useEffect(() => {
    // Categories drive the navbar/footer, so load them up front.
    dispatch(fetchCategories());
    // Validate a token restored from localStorage.
    if (hasToken) dispatch(refreshSession());
    // Intentionally runs once on startup.
  }, [dispatch]);

  return (
    <BrowserRouter>
      <ScrollToTop />
      <AppRoutes />
      <ToastContainer position="bottom-right" autoClose={2500} newestOnTop closeOnClick pauseOnHover={false} theme="light" />
    </BrowserRouter>
  );
};

export default App;
