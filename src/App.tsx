import { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import AppRoutes from '@/routes/AppRoutes';
import ScrollToTop from '@/components/common/ScrollToTop';
import { useAppDispatch } from '@/store/hooks';
import { restoreSession } from '@/store/slices/authSlice';
import { fetchCategories } from '@/store/slices/categorySlice';

const App = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    // Categories drive the navbar/footer, so load them up front.
    dispatch(fetchCategories());
    // Restore the session from the httpOnly refresh-token cookie (guests simply stay logged out).
    dispatch(restoreSession());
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
