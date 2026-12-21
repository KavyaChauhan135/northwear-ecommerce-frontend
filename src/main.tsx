import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { store } from '@/store';
import { sessionExpired } from '@/store/slices/authSlice';
import { setUnauthorizedHandler } from '@/api/axiosInstance';
import App from './App';
import './index.css';

// When the API answers 401, clear the session in Redux.
setUnauthorizedHandler(() => store.dispatch(sessionExpired()));

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>,
);
