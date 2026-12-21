import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { store } from '@/store';
import { sessionExpired, tokenRefreshed } from '@/store/slices/authSlice';
import { setAuthHandlers } from '@/api/axiosInstance';
import App from './App';
import './index.css';

// Let the Axios layer read the in-memory access token and update Redux when it
// refreshes or loses the session.
setAuthHandlers({
  getAccessToken: () => store.getState().auth.token,
  onTokenRefreshed: (session) => store.dispatch(tokenRefreshed(session)),
  onSessionExpired: () => store.dispatch(sessionExpired()),
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>,
);
