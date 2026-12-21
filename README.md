# Northwear — Men's Fashion E-Commerce (Frontend)

A responsive men's clothing store built with **React 19 + Vite + TypeScript + Redux Toolkit + Tailwind CSS v4**.
All data comes from the **Northwear API** (Node.js, Express, MongoDB), which lives in `../northwear-backend`, through a central Axios layer.

## Getting started

Start the backend first (see `../northwear-backend/README.md`):

```bash
cd ../northwear-backend
npm install
npm run seed       # demo catalogue, users and orders
npm run dev        # http://localhost:3000/api
```

Then the frontend:

```bash
cp .env.example .env   # VITE_API_BASE_URL=http://localhost:3000/api
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build
npm run preview    # serve the production build
```

### Demo accounts (after `npm run seed`)

| Role     | Email               | Password |
| -------- | ------------------- | -------- |
| Admin    | admin@northwear.com | admin123 |
| Customer | rahul@example.com   | user123  |

You can also register a new account. Registrations, carts, wishlists, orders and admin edits are all stored in
MongoDB. Run `npm run seed` in the backend to reset the demo data.

## Features

| Page                            | What it does                                                                                                                                             |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Home**                        | Hero, perks strip, dynamic categories, featured products, offer banner, latest arrivals                                                                  |
| **Shop**                        | Server-side category filter, search, sort, price range and pagination. All filters are kept in the URL, so they can be shared                              |
| **Product details**             | Image gallery, description, price/discount, sizes S–XXL, colours, quantity, add to cart, wishlist, related products                                      |
| **Cart**                        | Works for guests (saved in the browser); after login it is merged into the account cart stored on the server                                             |
| **Checkout** _(auth)_           | Shipping form with validation; the server prices the order, reserves stock and empties the cart                                                          |
| **Wishlist** _(auth)_           | Add/remove favourites from any product card or the details page (stored per account)                                                                     |
| **Account** _(auth)_            | Profile with avatar initial and order history                                                                                                            |
| **Login / Register** _(guests)_ | Validated forms, JWT auth with silent token refresh, show/hide password, return to the page that required login                                          |
| **Admin** _(admin)_             | Overview stats, plus full management of products, categories, orders (status) and users (role, active, delete), with server-side search and paging      |

Toast notifications (React Toastify) confirm login, registration, cart, wishlist, order and admin actions.
The avatar in the navbar shows the first letter of the logged-in user's first name.

## Project structure

```
src/
├── api/            axiosInstance.ts (base URL, interceptors), endpoints.ts, apiError.ts
├── services/       product, category, auth, user, cart, wishlist, order and admin services (Axios calls only)
├── store/          configureStore, typed hooks, selectors, thunkUtils, listeners (sync cart/wishlist on login)
│   └── slices/     auth, products, categories, cart, wishlist, users, orders, admin
├── types/          Shared TypeScript models (shaped like MongoDB documents)
├── components/
│   ├── common/     Button, FormField, Modal, ConfirmDialog, Avatar, Price, Rating, …
│   ├── layout/     Navbar, Footer, SearchBar, UserMenu, MainLayout, AdminLayout
│   ├── product/    ProductCard, ProductGrid, CategoryCard, Size/Colour pickers
│   ├── shop/       FilterPanel
│   └── admin/      AdminUI helpers, ProductFormModal, CategoryFormModal
├── pages/          Home, Shop, ProductDetails, Cart, Checkout, Wishlist, Account, Login, Register, NotFound
│   └── admin/      AdminOverview, AdminProducts, AdminCategories, AdminOrders, AdminUsers
├── routes/         AppRoutes (account and admin pages are lazy-loaded), ProtectedRoute / AdminRoute / GuestRoute
├── hooks/          useCategories, useWishlist, useDebounce, useClickOutside, useDocumentTitle
├── utils/          format, validators, productFilters (sort options), storage, image
├── config/env.ts   Typed environment variables
└── constants/      Routes, storage keys, shipping rules, colour presets
```

**Data flow:** `Component → dispatch(thunk) → service → Axios → API → ApiResponse<T> → slice`.
Components never call services or Axios directly.

## Backend connection

| Variable            | Default                     | Purpose                    |
| ------------------- | --------------------------- | -------------------------- |
| `VITE_API_BASE_URL` | `http://localhost:3000/api` | Base URL of the Express API |
| `VITE_API_TIMEOUT`  | `15000`                     | Request timeout (ms)       |

- **Auth:** nothing about the session is stored in `localStorage`.
  - The **access token** (15 min) lives only in Redux memory. The request interceptor sends it as
    `Authorization: Bearer <token>`.
  - The **refresh token** (7 days) is an `httpOnly` cookie set by the API, so page scripts can't read it
    (Axios uses `withCredentials`).
  - **On startup** the app calls `POST /auth/refresh`. The browser sends the cookie and gets back the user and a new
    access token; with no valid cookie the visitor is a guest. Protected routes wait for this check, so refreshing
    the page on `/account` or `/admin` keeps you there.
  - **When the access token expires,** the response interceptor gets a `401`, calls `POST /auth/refresh` once
    (shared by all calls that failed together) and retries them. If the refresh fails, the user is logged out.
- **Errors:** every error becomes `{ message, status, errors }`, and thunks show `message` in a toast.
- **Cart:** guests keep their cart in `localStorage`. On login it is merged into the server cart (`POST /cart/merge`),
  and from then on every change goes to the API.
- **Wishlist:** loaded from the API after login. Hearts update straight away and are rolled back if the request fails.

The full endpoint list is in `../northwear-backend/README.md`.
