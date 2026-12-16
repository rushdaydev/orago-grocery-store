# Orago Grocery — Strapi to Supabase Migration Roadmap (3–5 Days)

> **Status:** Planning / Pre-implementation  
> **Scope:** Migrate `orago-grocery-store` off the unmaintained Strapi v4 backend (`orago-grocery-server`) onto a dedicated serverless **Supabase** project + Next.js Route Handlers deployed on Vercel.

---

## 1. Agreed Decisions & Architecture

1. **Dedicated Supabase Project:** Provision a standalone Supabase project (`orago-grocery`) isolated from other portfolio databases.
2. **Dual Checkout Architecture (Midtrans Sandbox + Instant Simulation):**
   - **Mode A — Midtrans Snap Sandbox (`midtrans_sandbox`):** Server-side Next.js Route Handler (`POST /api/orders`) invokes `midtrans-client` (`Snap` with `isProduction: false`), stores the `token` and `redirect_url` in `payments`, and handles payment completion/status updates safely via webhook/callback verification (`POST /api/payments/midtrans-webhook`) or explicit sandbox status handling.
   - **Mode B — Instant Simulated Checkout (`simulated`):** Server-side Route Handler records the order and marks payment as simulated (`paymentMethod: "SIMULATED_CHECKOUT"`), clearly labeled in the UI as **Demo / Simulated Checkout** so portfolio reviewers and cold-outreach prospects can complete an end-to-end checkout without Midtrans test credentials or sandbox downtime.
3. **Authentication Migration (`next-auth` + Strapi JWT → Supabase Auth):**
   - Replace `next-auth` (`src/app/api/auth/[...nextauth]/*`), `ACCESS_TOKEN_KEY` cookie checks in `src/middleware.ts`, and `src/repositories/auth/index.ts` with `@supabase/ssr` + `@supabase/supabase-js`.
   - Support email/password registration & login, Google OAuth (`signInWithOAuth`), forgot/reset password, and password update, plus an optional 1-click demo shopper login for easy portfolio evaluation.
4. **Media & Asset Storage:**
   - Migrate product, category, slider, and avatar images from legacy Strapi/Cloudinary (`res.cloudinary.com`) to **Supabase Storage** (public `catalog` bucket + authenticated `avatars` bucket) or Cloudflare R2, updating `next.config.js` `images.remotePatterns`.
   - Replace `src/app/api/sign-cloudinary-params/route.ts` with Supabase Storage signed/authenticated upload handling (or remove Cloudinary if no longer needed).
5. **Security & Dependency Hygiene:**
   - Patch `next` from `14.0.3` to a patched `14.x` (or latest verified compatible release) and update `eslint-config-next`.
   - Replace `@strapi/blocks-react-renderer` and `qs` once `products` rich text (`additional_description`) and Strapi query builders are migrated.

---

## 2. Strapi → Supabase Postgres Schema Mapping

Mapped directly from `../orago-grocery-server/src/api/*/content-types/*/schema.json`, `src/components/ordered-item/ordered-item.json`, and `src/extensions/users-permissions/content-types/user/schema.json`:

| Strapi Collection / Type | Supabase Postgres Table | Key Columns & Types | RLS & Business Logic Notes |
| --- | --- | --- | --- |
| `up_users` (`users-permissions`) | `profiles` | `id uuid PK` (FK → `auth.users.id` `on delete cascade`), `username text unique`, `full_name text not null`, `phone text`, `avatar_url text`, `created_at`, `updated_at` | Auto-provision via trigger on `auth.users` insert; RLS `select`/`update` own profile (`auth.uid() = id`); public read of `full_name`/`avatar_url` only if needed for product reviews. |
| `categories` | `categories` | `id bigint PK`, `name text not null`, `slug text unique not null`, `icon_url text`, `color text`, `published_at timestamptz` | Public `SELECT` where `published_at is not null`. |
| `products` | `products` | `id bigint PK`, `name text not null`, `slug text unique not null`, `sku text unique`, `description text`, `additional_description jsonb`, `mrp bigint not null`, `selling_price bigint not null`, `item_quantity_type text`, `image_urls jsonb default '[]'`, `total_selling bigint default 0`, `average_rating numeric(3,2) default 0`, `type text check (type in ('Organic','Non-Organic'))`, `color text`, `published_at timestamptz` | Public `SELECT` where `published_at is not null`. Replace Strapi `blocks` with structured JSON/Markdown renderer. |
| `categories` ↔ `products` (M2M) | `product_categories` | `product_id bigint FK`, `category_id bigint FK`, composite PK `(product_id, category_id)` | Public `SELECT`. Replaces Strapi M2M join table. |
| `sliders` | `sliders` | `id bigint PK`, `campaign_name text`, `image_url text`, `type text default 'home'`, `description text`, `url text`, `published_at timestamptz` | Public `SELECT` where `published_at is not null`. |
| `user_carts` | `user_carts` | `id bigint PK`, `user_id uuid FK → profiles.id`, `product_id bigint FK → products.id`, `quantity int not null`, `amount bigint not null`, unique `(user_id, product_id)` | RLS: `auth.uid() = user_id` for all CRUD operations. |
| `saves` | `saves` | `id bigint PK`, `user_id uuid FK → profiles.id`, `product_id bigint FK → products.id`, unique `(user_id, product_id)` | RLS: `auth.uid() = user_id` for `SELECT`/`INSERT`/`DELETE`. |
| `addresses` | `addresses` | `id bigint PK`, `user_id uuid unique FK → profiles.id`, `first_name`, `last_name`, `address`, `city`, `state`, `zip`, `email`, `phone` | Replaces `address/services/address.ts` upsert controller with `supabase.from('addresses').upsert(..., { onConflict: 'user_id' })` + RLS `auth.uid() = user_id`. |
| `orders` | `orders` | `id bigint PK`, `user_id uuid FK → profiles.id`, `first_name`, `last_name`, `address`, `city`, `state`, `zip`, `email`, `phone`, `total_order_amount bigint not null`, `payment_status text` (`PAID` \| `UNPAID` \| `CANCELED` \| `EXPIRED`), `order_status text` (`ORDER_RECEIVED` \| `PROCESSING` \| `ON_DELIVERY` \| `DELIVERED`), `payment_method text`, `checkout_mode text` (`midtrans_sandbox` \| `simulated`), `created_at` | RLS: `auth.uid() = user_id` for `SELECT`. Order creation & cart clearing executed transactionally via server-side Route Handler / Postgres RPC so prices and totals are verified server-side. |
| `ordered-item` (component) | `order_items` | `id bigint PK`, `order_id bigint FK → orders.id on delete cascade`, `product_id bigint FK → products.id`, `product_name text`, `image_url text`, `slug text`, `quantity bigint not null`, `price bigint not null` | RLS: readable when parent `order.user_id = auth.uid()`. |
| `payments` | `payments` | `id bigint PK`, `order_id bigint unique FK → orders.id on delete cascade`, `token text not null`, `redirect_url text`, `provider text` (`midtrans_sandbox` \| `simulated`), `raw_status text`, `created_at` | RLS: readable when parent `order.user_id = auth.uid()`; mutations restricted to server (`service_role` / verified Midtrans notification handler). |
| `ratings` | `ratings` | `id bigint PK`, `product_id bigint FK → products.id on delete cascade`, `user_id uuid FK → profiles.id`, `value int check (value between 1 and 5)`, `comment text`, `created_at` | Replaces `rating/services/rating.ts`: Postgres trigger (`AFTER INSERT OR UPDATE OR DELETE ON ratings`) recalculates `products.average_rating` automatically. |

---

## 3. 5-Day Migration Roadmap

### Day 1 — Provision Supabase, Schema, RLS & Media Seed
- Create dedicated Supabase project `orago-grocery` and record `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` (only in `.env.local`, documented in `.env.example`).
- Author versioned SQL migrations for all tables above, indexes on `products(slug)`, `product_categories(category_id)`, `orders(user_id)`, and `ratings(product_id)`, plus RLS policies (`enable row level security` on every table).
- Add Postgres trigger functions:
  - `handle_new_user()` to populate `public.profiles` on `auth.users` insert.
  - `recalculate_product_rating()` to update `products.average_rating` whenever `ratings` changes.
- Create Storage buckets (`catalog` public, `avatars` authenticated) and prepare a repeatable seed script for categories, sliders, and realistic grocery products + images.

### Day 2 — Auth Migration & Dual-Mode Order/Payment API
- Install `@supabase/supabase-js` and `@supabase/ssr`; create `src/lib/supabase/client.ts`, `src/lib/supabase/server.ts`, and `src/lib/supabase/admin.ts` (server-only).
- Replace `src/middleware.ts` cookie checks (`ACCESS_TOKEN_KEY` / `next-auth.session-token`) with Supabase SSR session refresh and route protection for `/account`, `/checkout`, `/wishlist`, `/shopping-cart`, and auth pages.
- Remove `src/app/api/auth/[...nextauth]/*` and add `/auth/callback` route for OAuth / password reset PKCE code exchange.
- Implement server-side checkout Route Handlers:
  - `POST /api/orders`: Validates payload with Zod, authenticates user via Supabase server client, recomputes order totals from authoritative `products` prices, creates `orders` + `order_items` + `payments`, clears checked-out `user_carts` rows, and branches on `checkoutMode`:
    - `midtrans_sandbox`: calls `midtransClient.Snap({ isProduction: false, serverKey })` and returns `{ orderId, token, redirect_url }`.
    - `simulated`: skips external Midtrans call, sets `paymentStatus: "PAID"` (or configurable simulated result), `paymentMethod: "SIMULATED_CHECKOUT"`, and returns `{ orderId, mode: "simulated" }`.
  - `POST /api/payments/midtrans-webhook`: Verifies Midtrans SHA-512 signature (`order_id + status_code + gross_amount + serverKey`) and updates `orders.payment_status` & `orders.payment_method`.

### Day 3 — Refactor All 10 Frontend Repositories
Update each module in `src/repositories/` while preserving clean TypeScript types (using `{ data, error }` handling and Zod validation at boundaries):
- `auth/index.ts` → Supabase Auth (`signUp`, `signInWithPassword`, `signInWithOAuth`, `resetPasswordForEmail`, `updateUser`, `signOut`).
- `user/index.ts` → `profiles` read/update + avatar upload to Supabase Storage `avatars` bucket (replacing `sign-cloudinary-params`).
- `categories/index.ts` & `slider/index.ts` → direct Supabase queries against `categories` and `sliders`.
- `products/index.ts` → migrate `getProducts`, `getProductDetail`, `getSearchProducts`, `getRelatedProducts`, `getHotDealsProducts`, `getBestRatingProducts`, and `getBestSellerProducts` from `qs` / Strapi filters to Supabase PostgREST queries + replace `@strapi/blocks-react-renderer` in product detail view.
- `cart/index.ts` & `save/index.ts` → Supabase queries on `user_carts` and `saves` joined with `products`.
- `address/index.ts` → Supabase `upsert` on `addresses` (`onConflict: 'user_id'`).
- `review/index.ts` → insert into `ratings` (Postgres trigger handles `products.average_rating`).
- `order/index.ts` → `POST /api/orders` for creation + Supabase queries for `getOrders` and `getOrderDetails`.

### Day 4 — Checkout UX, Security Patch & End-to-End Verification
- Patch `next` (`14.0.3` → patched `14.x`) and `eslint-config-next`; update `next.config.js` `images.remotePatterns` for Supabase Storage domain and remove unused Strapi/Cloudinary/NextAuth packages (`next-auth`, `@strapi/blocks-react-renderer`, `qs`, `@types/qs`, `cloudinary`, `next-cloudinary`).
- Update checkout UI to offer:
  - **Midtrans Sandbox** (Snap popup / redirect with sandbox test notice)
  - **Simulated Instant Checkout** (explicitly badged **"Simulated Demo Mode — No real charge"**)
- Optionally add a **1-click Demo Account** banner on `/login` so portfolio visitors can test cart, wishlist, and checkout without manual sign-up.
- Test all user flows end-to-end: browse, search, category/price/organic filters, product detail + reviews, cart add/update/delete, wishlist save/remove, address upsert, Midtrans sandbox checkout, and simulated checkout.

### Day 5 — Quality Gates, Vercel Deployment & Portfolio Sync
- Run full quality gates locally:
  - Remove debug `console.log` statements
  - Prettier format check
  - ESLint (`npm run lint`)
  - TypeScript check (`npx tsc --noEmit`)
  - Unit tests (`npm test` / Zod & checkout calculation tests)
  - Production build (`npm run build`)
- Deploy to Vercel (`orago-grocery-store.vercel.app`) with production/preview environment variables configured.
- Update `rushday.dev` (`src/lib/content.ts`) with a live showcase card, updated description, and verified screenshot/thumbnail for **Orago Grocery**.

---

## 4. Operational Guardrails & Risks

- **Supabase Free-Tier Auto-Pause:** Free projects pause after 7 days of inactivity. Add a lightweight keep-alive check (e.g., scheduled health ping or external uptime monitor) before using the live URL in cold outreach.
- **Price Integrity:** Never trust client-submitted `totalOrderAmount` or item prices in `POST /api/orders`; always look up `products.selling_price` on the server before creating the Midtrans transaction or simulated payment.
- **Secrets Hygiene:** Never commit `.env*` or `MIDTRANS_SERVER_KEY` / `SUPABASE_SERVICE_ROLE_KEY`. Keep `.env.example` updated with placeholder keys only.
- **Git Workflow:** Implement in small feature branches (e.g., `feat/supabase-schema`, `feat/supabase-auth-checkout`, `feat/supabase-repositories`) with Conventional Commits; never commit directly to `main`.
