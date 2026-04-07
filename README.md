# Manon Mobile Shop

An Apple-inspired, minimalist mobile phone shop website, with a built-in admin CRM.

- **Frontend** — Next.js 14 (App Router) + TypeScript + Tailwind CSS
- **Backend** — Express.js + TypeScript + Prisma + PostgreSQL
- **Payment** — Cash on delivery
- **Direct contact** — WhatsApp click-to-chat on every page
- **Admin CRM** — single-password login, product CRUD with image uploads, order management, CSV export

## Repository layout

```
manon-mobile/
├─ backend/     # Express API on http://localhost:4000
├─ frontend/    # Next.js site on http://localhost:3000
└─ README.md
```

## Prerequisites

- Node.js ≥ 18.18
- PostgreSQL ≥ 14 (local or cloud)

## 1. Backend setup

```bash
cd backend
cp .env.example .env
# Edit .env and set DATABASE_URL, ADMIN_PASSWORD, COOKIE_SECRET

npm install
npx prisma migrate dev --name init
npm run seed        # populates 8 sample phones
npm run dev         # starts the API at http://localhost:4000
```

### Environment variables (`backend/.env`)

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `ADMIN_PASSWORD` | Password used to sign in at `/admin/login` |
| `COOKIE_SECRET` | Long random string used to sign the admin session cookie |
| `FRONTEND_URL` | Allowed CORS origin (default `http://localhost:3000`) |
| `PUBLIC_URL` | Public URL of the backend (default `http://localhost:4000`) |
| `PORT` | Backend port (default `4000`) |

## 2. Frontend setup

```bash
cd frontend
cp .env.example .env.local
# Default values work with the backend above

npm install
npm run dev         # starts the site at http://localhost:3000
```

### Environment variables (`frontend/.env.local`)

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_URL` | URL of the Express backend (default `http://localhost:4000`) |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Contact WhatsApp number with country code |
| `NEXT_PUBLIC_SHOP_NAME` | Brand name shown throughout the site (default `Manon`) |

## 3. Using the shop

- Home: `http://localhost:3000`
- Shop: `http://localhost:3000/shop`
- Cart: `http://localhost:3000/cart`
- Contact: `http://localhost:3000/contact`
- Admin: `http://localhost:3000/admin/login`

### As a customer

1. Browse phones on the home or shop page.
2. Click a product, add it to your bag, or tap **Order on WhatsApp** to contact the shop directly.
3. Go to the cart, adjust quantities, and proceed to checkout.
4. Enter delivery details and place the order. Payment happens in cash on delivery.

### As the admin

1. Visit `/admin/login` and enter `ADMIN_PASSWORD`.
2. **Dashboard** — totals, low-stock alerts, pending orders, monthly revenue.
3. **Products** — full CRUD with multi-image upload, drag-to-reorder, stock management, featured flag.
4. **Orders** — list all orders, expand to see items, change status (`PENDING → CONFIRMED → FULFILLED`), and export CSV.

## Customizing

- **WhatsApp number** — `NEXT_PUBLIC_WHATSAPP_NUMBER` in `frontend/.env.local`.
- **Shop name** — `NEXT_PUBLIC_SHOP_NAME`.
- **Currency** — `formatEUR()` in `frontend/src/lib/format.ts`. Change the locale/currency and all prices update.
- **Featured product on hero** — mark any product as "Featured" in the admin. The newest featured product becomes the hero.

## Production notes

- Run `npm run build` in both apps before deploying.
- In production, set `NODE_ENV=production` for the backend so cookies are sent with `Secure`.
- Image uploads live in `backend/uploads/`. Back up this directory (or swap in object storage) for production use.
- The admin is protected by a single hashed password plus a signed session cookie; for multi-user access, upgrade `backend/src/lib/auth.ts`.

## Scripts reference

### Backend (`backend/package.json`)

- `npm run dev` — start in watch mode with tsx
- `npm run build` — compile TypeScript to `dist/`
- `npm start` — run the compiled server
- `npm run seed` — seed sample products
- `npx prisma studio` — browse the database

### Frontend (`frontend/package.json`)

- `npm run dev` — start Next.js dev server
- `npm run build` — production build
- `npm start` — serve the production build
- `npm run lint` — run ESLint
