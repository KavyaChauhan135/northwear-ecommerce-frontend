# Northwear — Men's Fashion E-Commerce (Frontend)

A responsive men's clothing store built with **React 19 + Vite + TypeScript + Redux Toolkit + Tailwind CSS v4**.
It runs entirely on dummy data today, and its API layer is ready for a future **Node.js / Express / MongoDB** backend.

## Getting started

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build
npm run preview    # serve the production build
```

### Demo accounts (mock mode)

| Role     | Email               | Password |
| -------- | ------------------- | -------- |
| Admin    | admin@northwear.com | admin123 |
| Customer | rahul@example.com   | user123  |

You can also register a new account. In mock mode, everything you change is saved in `localStorage`:
registrations, orders, and admin edits to products, categories and users. To reset the demo data,
clear the `nw_mock_db` key, or run `localStorage.clear()` in the browser console.

## Features

| Page                            | What it does                                                                                                                                             |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Home**                        | Hero, perks strip, dynamic categories, featured products, offer banner, latest arrivals                                                                  |
| **Shop**                        | Category filter, search, sort (newest / price / name / rating), price presets and a custom range. All filters are kept in the URL, so they can be shared |
| **Product details**             | Image gallery, description, price/discount, sizes S–XXL, colours, quantity, add to cart, wishlist, related products                                      |
| **Cart**                        | Change quantities (limited by stock), remove items, clear the cart, order summary with free-shipping progress                                            |
| **Checkout** _(auth)_           | Shipping form with validation; places a mock order and reduces stock                                                                                     |
| **Wishlist** _(auth)_           | Add/remove favourites from any product card or the details page                                                                                          |
| **Account** _(auth)_            | Profile with avatar initial and order history                                                                                                            |
| **Login / Register** _(guests)_ | Validated forms, mock auth, show/hide password, return to the page that required login                                                                   |
| **Admin** _(admin)_             | Overview stats, plus full management of products, categories, orders (status) and users (role, active, delete)                                           |

Toast notifications (React Toastify) confirm login, registration, cart, wishlist, order and admin actions.
The avatar in the navbar shows the first letter of the logged-in user's first name.

## Project structure

```
src/
├── api/            axiosInstance.ts (base URL, interceptors), endpoints.ts, apiError.ts
├── services/       productService, categoryService, authService, userService, orderService
│   └── mock/       mockDb.ts + mock implementations of each service (same signatures)
├── data/           Dummy data: products.ts, categories.ts, users.ts, orders.ts
├── store/          configureStore, typed hooks, selectors, thunkUtils
│   └── slices/     auth, products, categories, cart, wishlist, users, orders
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
├── hooks/          useCatalog, useWishlist, useClickOutside, useDocumentTitle
├── utils/          format, validators, productFilters, storage, image
├── config/env.ts   Typed environment variables
└── constants/      Routes, storage keys, shipping rules, colour presets
```

**Data flow:** `Component → dispatch(thunk) → service → (mock | Axios) → ApiResponse<T> → slice`.
Components never call services or Axios directly.

## Switching to the real backend

1. Set the variables in `.env` (see `.env.example`):
   ```env
   VITE_API_BASE_URL=http://localhost:3000/api
   VITE_USE_MOCK_API=false
   ```
2. Restart `npm run dev`. That's it: every service file already contains its Axios implementation,
   and picks it instead of the mock when `VITE_USE_MOCK_API=false`.

### API contract the frontend expects

Every response uses the same envelope:

```jsonc
{ "success": true, "data": <T>, "message": "optional" }
// errors: { "success": false, "message": "Human readable", "errors": { "field": "msg" } }
```

Documents use MongoDB fields: `_id`, `createdAt` and `updatedAt`. `Product.category` is a category `_id` (ObjectId ref).

| Method              | Endpoint                             | Body / Query                                             | Returns                   |
| ------------------- | ------------------------------------ | -------------------------------------------------------- | ------------------------- |
| POST                | `/auth/login`                        | `{ email, password }`                                    | `{ user, token }`         |
| POST                | `/auth/register`                     | `{ firstName, lastName, email, password }`               | `{ user, token }`         |
| GET                 | `/auth/me`                           | —                                                        | `User`                    |
| POST                | `/auth/logout`                       | —                                                        | `null`                    |
| GET                 | `/products`                          | `?category&search&minPrice&maxPrice&sort&featured&limit` | `Product[]`               |
| GET                 | `/products/:id`                      | —                                                        | `Product`                 |
| POST / PUT / DELETE | `/products`, `/products/:id`         | `ProductInput`                                           | `Product` / `{ _id }`     |
| GET / POST          | `/categories`                        | `{ name, description, image }`                           | `Category[]` / `Category` |
| PUT / DELETE        | `/categories/:id`                    | partial category                                         | `Category` / `{ _id }`    |
| GET                 | `/users` _(admin)_                   | —                                                        | `User[]`                  |
| PATCH / DELETE      | `/users/:id` _(admin)_               | `{ role?, isActive? }`                                   | `User` / `{ _id }`        |
| GET                 | `/orders` _(admin)_ · `/orders/mine` | —                                                        | `Order[]`                 |
| POST                | `/orders`                            | `{ items, shippingAddress }`                             | `Order`                   |
| PATCH               | `/orders/:id/status` _(admin)_       | `{ status }`                                             | `Order`                   |

The Axios request interceptor sends `Authorization: Bearer <token>`. The response interceptor turns every
error into `{ message, status, errors }`, and a `401` logs the user out automatically.
