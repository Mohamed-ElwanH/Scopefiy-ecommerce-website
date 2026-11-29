# Scopefiy

A full-stack e-commerce app: an Express + MongoDB REST API and an Angular storefront with an admin dashboard.

- **Storefront:** https://scopefiy.vercel.app
- **API:** https://ecommerce-project-ashen-two.vercel.app (health check: `/api/health`)

> The API runs on a free serverless plan, so the first request after a quiet period can take a few seconds. There are no demo accounts in production: sign up as a new user to try the shop.

## Features

**Customers**
- Browse products by category and subcategory, search, product detail pages
- Guest cart that is merged into the account cart on login
- Checkout with saved addresses, order history, cancel pending orders
- Price-change detection in the cart (confirm the new price before ordering)
- Testimonials (moderated)
- Dark and light themes

**Admins** (separate dashboard)
- Manage products, categories and subcategories (soft delete)
- Change order statuses, block and unblock users, create other admins
- Approve or hide testimonials
- Sales report by date range

## Tech stack

| Part | Stack |
|---|---|
| API | Node.js, Express 5, Mongoose 9, JWT (`jsonwebtoken`), `bcrypt`, `multer`, `cors` |
| Frontend | Angular 22 (zoneless, signals), TypeScript, RxJS, `jwt-decode`, plain CSS with design tokens |
| Fonts | Playfair Display (headings), Inter (body) |
| Database | MongoDB (Atlas in production) |
| Tests | Vitest (30 frontend spec files); no server tests yet |
| Hosting | Vercel (API and frontend), MongoDB Atlas |

## Project structure

```
server/
  api/index.js        Vercel serverless entry (cached Mongoose connection)
  config/             database connection
  controllers/        one per resource
  middlewares/        auth, roles, blocked users, uploads
  models/             user, product, category, subCategory, cart, order, testimonial
  routes/             route wiring per resource
  seed.js             dev seed (local database only)
  seed.prod.js        production catalog seed (upsert, never drops data)
  seed.data.js        shared catalog data
  vercel.json         rewrites all paths to /api
frontend/
  public/             favicons and app icons
  src/enviroments/    env.ts (dev) and env.prod.ts (production API URL)
  src/styles.css      design tokens and global classes
  src/app/
    layout/           storefront: home, products, cart, checkout, orders, account, ...
    dashboard/        admin area
    shared/           login page, footer, image URL helper
    core/             guards, interceptors, services, models
  vercel.json         SPA rewrite to /index.html
```

## Running locally

Requirements: Node 20.19+ or 22.12+ (Angular 22), npm, and a MongoDB instance (local or Atlas).

**1. API**
```
cd server
npm install
```
Create `server/.env` from `server/.env.example` and fill in the values (see [Environment variables](#environment-variables)), then:
```
npm run dev
```

**2. Sample data (local database only)**
```
node seed.js
```
This wipes and recreates the collections with sample users, carts, orders and testimonials, and prints the dev logins. It refuses to run against a non-local URI.

**3. Frontend**
```
cd frontend
npm install
npm start
```
Open http://localhost:4200. In development the app uses the URLs defined in `frontend/src/enviroments/env.ts`.

## Environment variables

Server (`server/.env`, see `.env.example`):

| Name | Purpose |
|---|---|
| `MONGO_URI` | MongoDB connection string (required in production) |
| `SECRET_KEY` | JWT signing secret (required in production) |
| `JWT_EXPIRES_IN` | Token lifetime, for example `1d` |
| `PORT` | Port for local runs |
| `NODE_ENV` | Set to `production` when deploying |
| `CORS_ORIGIN` | Comma-separated allowed origins, no trailing slash. `*` is not honored |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Used only by `seed:prod` (password at least 12 characters) |

The frontend has no runtime environment variables. API URLs are set at build time in `src/enviroments/env.ts` (dev) and `env.prod.ts` (production).

## Scripts

| Where | Script | What it does |
|---|---|---|
| server | `npm start` | `node --env-file=.env server.js` |
| server | `npm run dev` | Same, with nodemon |
| server | `npm run seed:prod` | Production catalog seed plus the first admin from env vars |
| frontend | `npm start` | `ng serve` |
| frontend | `npm run build` | Production build |
| frontend | `npm test` | Vitest |

## API overview

All errors use the shape `{ "error": "message" }`.

| Resource | Endpoints | Access |
|---|---|---|
| Health | `GET /api/health` | public |
| Auth | `POST /api/auth/login` | public |
| Users | `POST /api/user` (signup) | public |
| | `GET /api/user/me`, `/me/addresses` (CRUD, set default) | user |
| | `GET /api/user`, `POST /api/user/admin`, `PUT /api/user/:id/block` | admin |
| Products | `GET /api/product`, `/:id`, `/:slug` | public |
| | `GET /api/product/all`, `/id/:id`, `POST`, `PUT /:id`, `DELETE /:id` | admin |
| Categories and subcategories | `GET /api/category`, `/api/subCategory` (+ `/:slug`) | public |
| | `GET /all`, `/id/:id`, `POST`, `PUT /:id`, `DELETE /:id` | admin |
| Cart | `GET /api/cart`, `PUT /item`, `PUT /item/quantity`, `PUT /item/confirm-price/:id`, `DELETE /`, `POST /merge` | user |
| Orders | `POST /api/order`, `PUT /cancel`, `GET /user-orders` | user |
| | `PUT /api/order/status/:id`, `GET /all-orders` | admin |
| Testimonials | `POST /api/testimonial`, `GET /api/testimonial` (approved only) | public |
| | `GET /all-testimonial`, approve, hide, delete | admin |
| Reports | `GET /api/reports/sales?startDate=&endDate=` | admin |

## Design notes

**Auth and security**
- JWT sent as `Authorization: Bearer <token>`; the frontend keeps it in `localStorage` and checks expiry before use.
- Passwords are hashed with bcrypt (cost 12), excluded from queries by default and stripped from every JSON response.
- Role checks (`user` / `admin`) on every protected route; blocked users cannot log in or place and cancel orders.
- Signup always creates a `user`; admins can only be created by another admin or by the production seed.
- CORS uses an explicit allowlist from `CORS_ORIGIN`.

**Orders and stock**
- An order is created inside a transaction. Stock is decremented per item only if enough is available, so the shop cannot oversell.
- Order status changes are atomic: if two changes race, the loser gets `409 { "error": "Order status changed, reload and try again" }`.
- Canceling or refunding a pending or in-progress order restores stock exactly once.
- Prices must be greater than 0 on both the server and the frontend.

**Catalog**
- Products, categories and subcategories are soft deleted; public endpoints hide deleted and inactive items.

## Deployment

- **Database:** MongoDB Atlas. The Network Access list must allow Vercel's changing IPs (`0.0.0.0/0`), so protect the database with a strong user password.
- **API:** Vercel project with Root Directory `server`. `api/index.js` is the serverless entry and caches the Mongoose connection; `vercel.json` rewrites every path to it. Set `NODE_ENV`, `MONGO_URI`, `SECRET_KEY`, `JWT_EXPIRES_IN` and `CORS_ORIGIN` (exact frontend URL). Redeploy after changing environment variables.
- **Frontend:** Vercel project with Root Directory `frontend`, Angular preset, build command `npm run build`, output directory `dist/frontend/browser`. `vercel.json` rewrites all routes to `/index.html`.
- **Production data:** run `npm run seed:prod` once with `MONGO_URI`, `NODE_ENV=production`, `ADMIN_NAME`, `ADMIN_EMAIL` and `ADMIN_PASSWORD` set in your shell. It upserts the catalog by slug and creates the admin if it does not exist.

## Known limitations

- **Image upload is disabled in production.** Vercel's filesystem is read-only, so the API answers `501` when files are uploaded. Seeded products use CDN image URLs. Persistent uploads would need object storage such as S3 or Cloudinary.
- Admin-created products without images fall back to `placeholder.jpg`, which is not served in production, so they show a broken image.
- Free-tier cold starts add a short delay to the first request.
- No rate limiting or security headers (helmet) yet.
- No server-side tests.
