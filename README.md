# sellingGas CM

A Next.js 16 e-commerce application for culinary gas, cream whippers and accessories, with a customer storefront, accounts, checkout, wholesale programme, compliance controls and an admin dashboard.

## Stack

- Next.js 16 (App Router, Server Components, Server Actions, `proxy.ts`), React 19, TypeScript
- Tailwind CSS 4, Lucide icons, `next/font` (Inter + Playfair Display), `next/image`
- PostgreSQL on Supabase via Prisma 6
- Zod validation, bcrypt password hashing, database-backed sessions (httpOnly cookie)
- Stripe Checkout (test mode until live keys are supplied)
- WhatsApp click-to-chat for customer contact (no email sending)

## Getting started

```bash
cp .env.example .env          # fill in your database URLs etc.
npm install                    # also runs `prisma generate`
npm run db:migrate             # applies migrations (non-destructive)
npm run db:seed                # inserts starter catalogue + admin user if missing (never overwrites)
npm run dev                    # http://localhost:3000
```

The seed prints the admin login the first time it creates it. Set `ADMIN_EMAIL` / `ADMIN_PASSWORD` before seeding to choose your own.

### Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` / `build` / `start` | Develop, build, run production |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | ESLint |
| `npm test` | Unit tests (money, age, validation rules) |
| `node --env-file=.env tests/e2e.mjs` | Browser end-to-end test against a running server (needs `ADMIN_EMAIL`, `ADMIN_PASSWORD`; uses `/usr/bin/chromium` or `CHROME_PATH`) |

## Architecture

```
app/
  (shop)/            storefront: home, products, product detail, categories, cart, checkout,
                     account, auth pages, wholesale, FAQ, contact, blog, policy pages
  admin/             protected dashboard (ADMIN role only)
  actions/           server actions (auth, account, checkout, public forms, admin)
  api/               cart pricing, image upload/serve, Stripe webhook
components/          ui/, layout/, products/, cart/, checkout/, account/, forms/, admin/
lib/                 db, auth/, catalog, pricing, orders, compliance, settings, validation, payments/
prisma/              schema, migrations, seed
proxy.ts             optimistic sign-in redirect for /admin, /account, /checkout
```

Key rules enforced on the server:

- **Prices are never trusted from the browser.** The cart is stored in `localStorage` for persistence, but every display total and every order is re-priced from the database (`lib/pricing.ts`).
- **Stock is reserved atomically** when an order is placed and returned if it is cancelled.
- **Wholesale prices** apply only to `APPROVED` trade accounts ordering at least the product's MOQ.
- **Admin access** is checked in the admin layout *and* in every admin server action / API route.

## Security

- Passwords hashed with bcrypt; sessions are random tokens stored hashed in the database (httpOnly, SameSite=Lax cookie).
- Rate limits: sign-in (8 attempts / 15 min per email, 30 per IP), registration (5 / hour per IP), contact form, trade applications and order placement. The limiter is in-memory per server instance — back it with Redis/Upstash if you run several instances.
- Password reset links are created by staff (Admin → Customers → customer → Password reset) after the customer asks on WhatsApp. Links expire after 1 hour, are single-use, and creating a new one invalidates older links. Resetting a password signs out all sessions.
- Security headers: `X-Frame-Options: DENY`, `nosniff`, a restrictive CSP (`frame-ancestors`, `form-action`, `object-src`), `Referrer-Policy`, `Permissions-Policy`, HSTS in production.
- Image uploads are admin-only, type-checked by file signature (no SVG), 4MB max (Vercel's request limit is 4.5MB).

## Customer contact

The app sends no email. Customers reach the team through the WhatsApp button shown on every shop page, the footer and the contact page; the number is set in **Admin → Settings → WhatsApp number** (default +44 7343 053226; leave empty to hide the button). Order status is visible to customers in **My account → Orders**, and enquiries and trade applications appear in the admin dashboard.

## Managing the store (admin)

Sign in with an admin account and open `/admin`:

- **Products** → *New product*: name, category, brand, prices (retail, sale, trade), stock, specifications, images (upload or URL), flags (featured, bestseller, new, age-restricted, active). Edit or deactivate existing products from the list.
- **Categories**, **Banners**, **FAQs**, **Pages & blog posts**, **Discounts**: create, edit, delete.
- **Orders**: change status, mark bank transfers paid, verify customer age.
- **Customers**: age verification, trade pricing, admin role, password reset links.
- **Wholesale**: review trade applications. **Compliance**: the audit log. **Settings**: store details, delivery, WhatsApp number.

## Compliance workflow

1. 18+ acknowledgement on first visit.
2. Date of birth required at registration — under-18s cannot create an account.
3. At checkout the customer must confirm: 18+, culinary/catering use only, and the misuse warning.
4. Delivery is restricted to the countries configured in **Admin → Settings**.
5. Orders containing age-restricted products are placed in **Awaiting verification** until staff verify the customer's age (Admin → Orders / Customers). Only then can they be paid.
6. Every declaration, verification, rejection and blocked checkout is written to the append-only **Compliance log** with IP and user agent.

> Before taking real orders, have the legal requirements for your jurisdiction and every destination you ship to confirmed by a qualified adviser, and replace the starter policy pages (Admin → Pages) with reviewed versions. For automated ID checks, integrate an age-verification provider and record its result through the same `setAgeStatusAction` path.

## Payments

- **Bank transfer** works out of the box: staff mark payment as received in the order screen.
- **Card (Stripe Checkout)**: add `STRIPE_SECRET_KEY` (an `sk_test_…` key outside production) and `STRIPE_WEBHOOK_SECRET`, then point a webhook for `checkout.session.completed` at `/api/stripe/webhook`. For local testing: `stripe listen --forward-to localhost:3000/api/stripe/webhook`. Card details never touch this application.

## Images

Product, category and banner artwork in `public/images` are original placeholder illustrations. Replace them from the admin dashboard: uploads (PNG/JPEG/WebP/AVIF ≤4MB) are stored in the database and served from `/api/media/<id>`.

## Database notes

- Supabase direct connections are IPv6-only; this project uses the IPv4 **session pooler**.
- Row Level Security is enabled on every table (migration `enable_rls`) so Supabase's public REST API cannot read app data; Prisma connects as the owner and is unaffected. Keep RLS enabled on any table you add.
- Never commit `.env`. Rotate the database password if it has been shared.

## Deployment (Vercel)

1. In Vercel, **Add New → Project** and import the GitHub repository. Framework preset: Next.js; the defaults (`npm install`, `npm run build`) are correct.
2. Add these environment variables (Project → Settings → Environment Variables) for Production and Preview:
   | Name | Value |
   | --- | --- |
   | `DATABASE_URL` | Supabase **transaction pooler**: `postgresql://postgres.<ref>:<password>@aws-0-eu-west-1.pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1&sslmode=require` |
   | `DIRECT_URL` | Supabase **session pooler** (port 5432), used only by migrations |
   | `SESSION_SECRET` | output of `openssl rand -hex 32` |
   | `NEXT_PUBLIC_SITE_URL` | your site URL, e.g. `https://your-project.vercel.app` (used in password reset links) |
   | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | optional; `sk_test_…` keys until you go live |
3. Deploy. `vercel.json` pins functions to Dublin (`dub1`), next to the Supabase database in eu-west-1 — change it if your database is elsewhere.
4. The database is already migrated and seeded. For future schema changes run `npm run db:migrate` from your machine; the build never touches the database.
5. If you enable Stripe, add a webhook for `checkout.session.completed` pointing at `https://<your-domain>/api/stripe/webhook`.
