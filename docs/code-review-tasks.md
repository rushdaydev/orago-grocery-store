# Code Review Task Breakdown

Generated from the two-axis full-codebase audit (**Standards, Security, Bugs, Performance, Redundancy & Smells** + **Spec Compliance vs. [roadmap.md](./roadmap.md)**) alongside local QA findings.

---

## P0 — Security & Broken Core Flows

- [ ] **Gate `checkoutMode: 'simulated'` behind a server-only environment flag**
  - **File:** `src/app/api/orders/route.ts`
  - **Issue:** Any authenticated user can submit `checkoutMode: 'simulated'` in production to create an order immediately marked `PAID`.
  - **Action:** Guard simulated checkout with a server-only env flag (e.g. `ENABLE_SIMULATED_CHECKOUT === 'true'`) and return `403` when disabled.

- [ ] **Harden `POST /api/payments/midtrans-webhook` amount & state transitions**
  - **File:** `src/app/api/payments/midtrans-webhook/route.ts`
  - **Issue:** Updates `orders.payment_status` without verifying `gross_amount === total_order_amount`, allows terminal `PAID` orders to be downgraded by delayed/replayed webhooks, and overwrites `payment_method` with `null` when `payment_type` is omitted.
  - **Action:** Fetch the target order first, verify `gross_amount`, block status downgrades from `PAID`, and only update `payment_method` when defined.

- [ ] **Unblock the password reset flow in middleware**
  - **Files:** `src/middleware.ts`, `src/repositories/auth/index.ts`, `src/app/auth/callback/route.ts`
  - **Issue:** `/auth/callback?next=/reset-password` creates an authenticated recovery session, then `middleware.ts` redirects `/reset-password` to `/account/dashboard` because `'/reset-password'` is listed in `LOGIN_PATHS`.
  - **Action:** Remove `'/reset-password'` from `LOGIN_PATHS`.

- [ ] **Fix anonymous `profiles(full_name)` join blocked by RLS & grants**
  - **Files:** `src/repositories/products/index.ts`, `src/repositories/review/index.ts`, `supabase/migrations/20261216000002_triggers_and_rls.sql`
  - **Issue:** Both repositories query via `createSupabasePublicClient()` (`anon`) and join `profiles(full_name)`, while `anon` has no `SELECT` grant on `profiles` and RLS restricts reads to `auth.uid() = id`.
  - **Action:** Expose reviewer display names via a public-safe view/RPC or denormalized `reviewer_name` column on `ratings`.

- [ ] **Guard unknown product slug in product detail page**
  - **File:** `src/components/pages/ProductDetails/index.tsx`
  - **Issue:** Accessing `product[0].attributes` without a guard throws a `TypeError` (500) when `getProductDetail` returns an empty array.
  - **Action:** Call Next.js `notFound()` when `!product[0]`.

---

## P1 — High / Medium Bugs, Atomicity & Spec Gaps

- [ ] **Make order creation atomic and defer cart clearing for Midtrans**
  - **File:** `src/app/api/orders/route.ts`
  - **Issue:** Performs 4 separate DB writes (`orders` → `order_items` → `payments` → `user_carts`) with no transaction or rollback if `payments` fails, swallows `user_carts` delete errors, and clears the cart before a Midtrans Snap payment completes.
  - **Action:** Wrap `orders`, `order_items`, and `payments` (+ cart clear for `simulated`) in a Postgres RPC transaction (or roll back `orders` on failure), and clear carts for `midtrans_sandbox` only when webhook confirms `PAID`.

- [ ] **Harden `sanitizeNextPath` against backslash open redirects**
  - **File:** `src/app/auth/callback/route.ts`
  - **Issue:** Only checks `!startsWith('/') || startsWith('//')`; payloads such as `/\evil.com` can still resolve off-origin in browsers.
  - **Action:** Reject backslashes (`\`) and assert `new URL(next, origin).origin === origin`.

- [ ] **Move profile fetch out of `onAuthStateChange` and clear React Query on logout**
  - **File:** `src/context/useAuth.tsx`
  - **Issue:** Awaiting `supabase.from('profiles')` inside `onAuthStateChange` risks Supabase auth lock deadlocks/races, and `signOut()` leaves stale React Query cache behind.
  - **Action:** Move profile loading into a `useEffect` keyed on `authUser?.id` with cleanup cancellation, and clear React Query cache inside `signOut()`.

- [ ] **Scope Cart and Wishlist query keys by `userId`**
  - **Files:** `src/query/cart/index.ts`, `src/query/save/index.ts`
  - **Issue:** Static query keys (`['cart-items']`, etc.) without `userId` and `enabled: Boolean(userId)` cache `[]` before login completes and serve stale state across sessions.
  - **Action:** Include `userId` in `queryKey` and set `enabled: Boolean(userId)`.

- [ ] **Fix `ORAGO-` order ID parsing (`NaN` bug) and missing redirect fallback**
  - **Files:** `src/components/parts/Account/OrderHistory/OrderHistoryTable.tsx`, `src/components/pages/Checkout/Complete/index.tsx`, `src/components/pages/OrderHistory/OrderDetail/index.tsx`
  - **Issue:** Coercing `ORAGO-123` with `+orderId` yields `NaN`, firing `eq('id', NaN)` without guards, and `OrderHistoryTable` calls `router.replace(result.finish_redirect_url)` without a fallback route.
  - **Action:** Parse order IDs with `parseMidtransOrderId`, gate `useGetOrderDetails` on a valid positive integer, and provide a safe fallback route.

- [ ] **Guard `window.snap.pay` and simplify `useSnapPay`**
  - **File:** `src/hooks/useSnapPay.ts`
  - **Issue:** Calling `window.snap.pay` throws if triggered before the async Snap script loads; also wraps a single stateless call inside a Zustand store.
  - **Action:** Check `if (!window.snap)` with user toast feedback, and simplify the Zustand store into a plain hook or helper.

- [ ] **Fix broken Home category banner CTA**
  - **File:** `src/components/pages/Home/index.tsx`
  - **Issue:** Banner CTA points to `/shop/vegetables`, whereas the seeded category slug is `organic-vegetables`.
  - **Action:** Update the CTA target to `/shop/organic-vegetables`.

- [ ] **Prevent duplicate user ratings and implement review submission per spec**
  - **Files:** `supabase/migrations/` (new migration), `src/repositories/review/index.ts`
  - **Issue:** `ratings` lacks `UNIQUE (product_id, user_id)` (allowing score skew), and `review/index.ts` only implements `getReviews` without inserting into `ratings` as specified in the roadmap.
  - **Action:** Add `unique (product_id, user_id)` to `ratings` and implement `createReview` in `src/repositories/review/index.ts`.

- [ ] **Add `"test"` script to `package.json`**
  - **Files:** `package.json`, `src/lib/checkout/orderPricing.test.ts`
  - **Issue:** Unit test file exists (`orderPricing.test.ts`), but `package.json` does not define a `"test"` script as required by the Day 5 roadmap quality gates.
  - **Action:** Add `"test"` script in `package.json` running the unit test suite.

- [ ] **Reconcile `avatars` bucket visibility with roadmap spec**
  - **Files:** `supabase/migrations/20261216000003_storage_buckets.sql`, `src/repositories/user/index.ts`, `docs/roadmap.md`
  - **Issue:** Spec calls for an authenticated `avatars` bucket, while migration sets `public = true` paired with `getPublicUrl`.
  - **Action:** Either switch avatar reads to signed URLs on a private bucket or update the roadmap decision to explicitly document public-read avatars.

---

## P2 — Performance & Reliability

- [ ] **Eliminate double mount fetch and race condition on `/shop`**
  - **Files:** `src/context/useProducts.tsx`, `src/components/pages/Shop/index.tsx`
  - **Issue:** Mount triggers an unfiltered `{}` fetch before applying URL/category filters with no abort/sequence guard; slower initial responses can overwrite filtered results.
  - **Action:** Initialize filter state directly from route props/URL params or migrate product listing state to TanStack Query.

- [ ] **Move Hot Deals discount filtering from JS into Postgres**
  - **File:** `src/repositories/products/index.ts`
  - **Issue:** Fetches all published products unbounded into JS, computes `discountPct >= 25`, sorts, and slices 3 rows client-side.
  - **Action:** Implement filtering, sorting, and `LIMIT 3` in a Postgres view or RPC.

- [ ] **Bound `getSearchProducts` results and escape LIKE wildcards**
  - **File:** `src/repositories/products/index.ts`
  - **Issue:** Search query lacks `.range()` pagination/limits and interpolates raw `%` / `_` characters into `ilike`.
  - **Action:** Add `.range(0, 19)` and escape SQL LIKE wildcards (`%`, `_`, `\`).

- [ ] **Make cart quantity increment atomic**
  - **File:** `src/repositories/cart/index.ts`
  - **Issue:** Read-then-write (`findCartItem` → `updateCart`) is vulnerable to race conditions on rapid double-clicks.
  - **Action:** Replace with an atomic Postgres RPC or `upsert` increment.

---

## P3 — Redundancy, Dead Code & Standards Hygiene

- [ ] **Add `import 'server-only'` to server-secret modules**
  - **Files:** `src/lib/supabase/admin.ts`, `src/lib/checkout/midtrans.ts`
  - **Action:** Add `import 'server-only'` at the top of both files so accidental client imports fail at build time.

- [ ] **Remove unused `cookies-next` dependency**
  - **File:** `package.json`
  - **Action:** Confirm with user and uninstall unused `cookies-next` package.

- [ ] **Delete dead stubs, unused exports, and legacy Strapi OAuth routes**
  - **Files:**
    - `src/repositories/order/index.ts` (`updateOrder` no-op stub + call sites in `CheckoutComponent.tsx` and `OrderHistoryTable.tsx`)
    - `src/repositories/user/index.ts` (unused `updateUserAvatar` export)
    - `src/app/(routes)/(auth)/(provider)/connect/[provider]/redirect/page.tsx` and `src/components/pages/Auth/AuthProviderRedirect/*`
  - **Action:** Remove dead code and obsolete Strapi redirect routes.

- [ ] **Convert `interface SuccessPaymentResponse` to `type`**
  - **File:** `src/types/midtrans.ts`
  - **Action:** Replace `interface` with `type` per repository TypeScript conventions.

- [ ] **Validate boundary params with Zod and un-hardcode image hostname**
  - **Files:** `src/components/pages/Shop/index.tsx`, `src/components/pages/OrderHistory/OrderDetail/index.tsx`, `next.config.js`
  - **Action:** Validate query/route params with Zod instead of bare `Number()`/`+` coercions, and derive the Supabase Storage hostname in `next.config.js` from `NEXT_PUBLIC_SUPABASE_URL`.

- [ ] **Deduplicate Supabase env helpers, Snap script loader, and product mappers**
  - **Files:**
    - `src/lib/supabase/client.ts`, `src/lib/supabase/server.ts`, `src/lib/supabase/public.ts` (`getSupabasePublicEnv()`)
    - `src/components/pages/Checkout/index.tsx`, `src/components/pages/Checkout/Success/index.tsx`, `src/components/parts/Account/OrderHistory/OrderHistoryTable.tsx` (Snap `<script>` loader)
    - `src/repositories/products/index.ts`, `src/repositories/save/index.ts` (`extractImageUrls` / category mapper helpers)
  - **Action:** Extract shared helper modules/hooks.

- [ ] **Align repository boundaries with `{ data, error }` + Zod validation**
  - **Files:** `src/repositories/*/index.ts`
  - **Action:** Refactor external-input repositories incrementally to validate inputs with Zod and return `{ data, error }` consistently per roadmap conventions.

---

## Bonus — Incidental UI Polish (Observed During Local QA)

- [ ] **Fix `AccountSidebar` Logout link and `"Dasboard"` typo**
  - **Action:** Wire Logout to `useAuth().signOut()` instead of `<Link href="/logout">` (404) and fix the `"Dasboard"` spelling typo.

- [ ] **Fix seeded `sliders.url` destinations**
  - **Files:** `supabase/seed.sql` (+ live DB `sliders` rows)
  - **Action:** Update `/products?category=...` URLs to `/shop/<categorySlug>` so home prefetching stops hitting 404s.

- [ ] **Add missing `key` prop in `OrderItems`**
  - **File:** `src/components/parts/OrderDetails/OrderItems.tsx`
  - **Action:** Add a stable React `key` prop when mapping order items.

- [ ] **Redirect cleanly after client-side sign-in on `/login`**
  - **File:** `src/components/parts/Form/SigninForm.tsx`
  - **Action:** Navigate explicitly to `next` or `/account/dashboard` after sign-in succeeds so the URL doesn't remain stuck at `/login`.
