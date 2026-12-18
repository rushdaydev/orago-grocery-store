# Legacy Revive Final Verification Checklist

**Date:** 2026-12-17
**Baseline Branch / Commit:** `development` @ `2e62f41`
**Supabase Project ID:** `cwvhecyfpztscthjvhva`

## Already Verified Baseline

- UI redesign Batch 1–3 merged into `development` via PR #4 (`2e62f41`)
- Zero remaining `strapi` references inside `src/`
- Static & build checks passing: `npx tsc --noEmit`, `npm run lint`, and `npm run build` (`21/21` routes)
- Unit tests passing: `6/6` tests in `src/lib/checkout/orderPricing.test.ts`
- Desktop (`1440×900`) E2E **Simulated Instant Checkout** passing (Order `#2`, `Rp 183.000`, `PAID`, `SIMULATED_CHECKOUT`)

---

## Completion Targets (Definition of Done)

| Target                                | Included Scope                                                                                                                          | Trade-offs                                                                                                                    |
| :------------------------------------ | :-------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------- |
| **Target A — Portfolio / Demo Ready** | **Phase 1 + Phase 2 + Phase 3** (excluding SMTP-blocked reset email if default Supabase email quota/SMTP is unconfigured) + **Phase 5** | Fast sign-off; safe for demos and portfolio showcase, though without automated UI regression suite or Lighthouse optimization |
| **Target B — Production Ready**       | **Phases 1–5** (including Lighthouse / Core Web Vitals, Midtrans Sandbox verification, and staging/preview deployment smoke test)       | Higher effort before release, but minimizes security, regression, and runtime risks under real traffic                        |

---

## Phase 1 — Security, RLS & API Guards (High Priority)

- [x] **1.1 Auth middleware & route guards (`src/middleware.ts`)**
  - **Step:** Inspect `src/middleware.ts` and test direct navigation as an unauthenticated guest to `/account/dashboard`, `/account/orders-history`, `/account/settings`, `/shopping-cart/checkout`, and `/wishlist`, plus authenticated navigation to `/login`, `/register`, `/forgot-password`, and `/reset-password`.
  - **Expected:** Unauthenticated guests are redirected to `/login` (without leaking protected HTML/data); authenticated users visiting `/login` or `/register` are handled consistently without blocking password-recovery users on `/reset-password`.
  - **Result (`2026-12-17`):** **Fixed & Re-tested:** Removed `/reset-password` from `LOGIN_PATHS` in `src/middleware.ts`. Guest requests to all 7 private paths still return `307` -> `/login`. Authenticated requests to `/login`, `/register`, `/forgot-password`, and `/account` return `307` -> `/account/dashboard`, while `/reset-password` returns HTTP `200`.

- [x] **1.2 Supabase Security & Performance Advisors**
  - **Step:** Run Supabase `get_advisors` (`security` and `performance`) on project `cwvhecyfpztscthjvhva`.
  - **Expected:** All application tables in `public` have Row Level Security (RLS) enabled with scoped policies, no unintended public write access exists, and critical foreign keys/filter columns are indexed.
  - **Result (`2026-12-17`):** `0` RLS/schema errors across all 12 `public` tables. Security advisor returned 1 `WARN` (`auth_leaked_password_protection` disabled); Performance advisor returned 7 `INFO` (`unused_index` on low-volume demo tables, `0` missing-index warnings).

- [x] **1.3 RLS & IDOR isolation check**
  - **Step:** Create or sign in with a **second user account** (distinct from `demo@orago.store`), then attempt to visit `/account/orders-history/2` and query `orders`, `order_items`, `payments`, `user_carts`, `saves`, `addresses`, and `profiles` rows belonging to `demo@orago.store` (`f6176bdf-ae0b-49e9-a76a-724a1e9d57a4`).
  - **Expected:** Access to another user's order detail returns not-found/unauthorized, and Supabase queries return zero cross-tenant rows.
  - **Result (`2026-12-17`):** Verified with temporary User B (cleaned up afterward): `anon` client saw `0` rows on all 7 private tables while reading `16` published products and `6` categories. User B saw `0` cross-tenant rows for `demo@orago.store` / Order `#2`, updated `0` rows on cross-tenant `profiles`, and received HTTP `403` (`42501` RLS violation) on direct `orders` insert.

- [x] **1.4 `POST /api/orders` negative & tamper tests**
  - **Step:** Send `POST /api/orders` requests for: (a) unauthenticated session, (b) authenticated user with an empty cart, (c) rapid double-submit / duplicate order creation, and (d) manipulated item prices / `totalOrderAmount` in request body.
  - **Expected:** (a) returns HTTP `401`; (b) returns HTTP `400`; (c) does not create duplicate corrupted orders once cart is cleared; (d) server ignores client pricing and persists totals computed solely by `calculateAuthoritativeOrder()`.
  - **Result (`2026-12-17`):** **Fixed & Re-tested:** Added `isSimulatedCheckoutEnabled()` env gate, atomic `user_carts` delete+return claim, rollback helper `restoreClaimedCart`, and `matchCartItemsToRequest()` DB quantity enforcement (`11/11` unit tests pass). Live re-test results: (Pass A `NODE_ENV=production` w/o `ENABLE_SIMULATED_CHECKOUT`) `simulated` returns `403` leaving cart intact; (Pass B `ENABLE_SIMULATED_CHECKOUT=true`) unauth -> `401`, `items: []` -> `400`, empty `user_carts` -> `409`, tampered price `1` & qty `99` on seeded qty `1` -> `201` with authoritative `totalOrderAmount: 39000` & cleared cart, concurrent `Promise.all` double-submit -> `1 × 201` (`#8`) + `1 × 409`. Test orders (`#7`, `#8`) cleaned up.

- [x] **1.5 `POST /api/payments/midtrans-webhook` signature guard**
  - **Step:** Send `POST /api/payments/midtrans-webhook` with missing, empty, or forged `signature_key` payloads (even while live Midtrans Sandbox checkout is deferred).
  - **Expected:** Requests are rejected (`401`/`403`/`400`/`500` fail-closed) and never mutate any order status to `PAID`.
  - **Result (`2026-12-17`):** Live requests (`invalidJson`, `missingSig`, `emptySig`, `forgedSig` targeting `ORAGO-2`) all failed closed with HTTP `500` (`MIDTRANS_SERVER_KEY is not configured.`); Order `#2` remained untouched (`PAID`, `183000`, `simulated`). Unit assertions on `verifyMidtransSignature` + `computeMidtransSignature` (`src/lib/checkout/orderPricing.ts`) passed `4/4` (valid SHA-512 accepted; empty, short, and same-length forged signatures rejected).

---

## Phase 2 — Auth Lifecycle & Untested Core Flows E2E (High Priority)

- [x] **2.1 Auth lifecycle (`/register`, `/forgot-password`, `/reset-password`, Logout)**
  - **Step:** Test user registration on `/register`, forgot-password submission on `/forgot-password` (note SMTP limits if using Supabase default mailer), password reset route `/reset-password`, and sign-out trigger across header/account navigation.
  - **Expected:** Valid registration/login updates session cleanly; logout clears Supabase auth cookies/state and redirects cleanly without triggering `404` on `/logout`.
  - **Result (`2026-12-17`):** **Fixed & Re-tested:** `/login` (`200` -> `/account/dashboard`) and `/reset-password` (`200`, updated password via `PUT /auth/v1/user` -> re-login) pass. Replaced `AccountSidebar.tsx` `/logout` link with an interactive `signOut` button and added `router.replace('/login')` + `<SheetClose>` to both `AccountSidebar.tsx` & `UserSidebar.tsx`. Live re-test verified both sidebars clear sessions, redirect cleanly to `/login`, block `/account/dashboard` afterward, and emit `0` `/logout` `404` requests. (`/register` & `/forgot-password` error toasts verified; live email delivery requires a non-reserved domain/SMTP in Target B.)

- [x] **2.2 Wishlist E2E (`/wishlist`)**
  - **Step:** Verify guest access behavior, add and remove products from cards/PDP, inspect `/wishlist` UI, reload page to verify Supabase persistence, and confirm empty state when all saved items are removed.
  - **Expected:** Saved state matches database across reloads, removing items updates UI immediately, and empty state displays a clear CTA back to `/shop`.
  - **Result (`2026-12-17`):** **Fixed & Re-tested:** Fixed `WishlistSidebar.tsx` (`WIshlist` -> `Wishlist`, `/shop/<category>/<slug>` links, closes drawer on navigation), `WishlistTable.tsx` (empty-state card with `"Your wishlist is empty"` + `"Browse Products"` CTA), `CartButton.tsx` (`ariaLabel`), and `RemoveWishlistButton.tsx` (`aria-label`). Live re-test verified `0` `/product/...` `404` prefetches, drawer closes on `View Wishlist`, row buttons carry descriptive `aria-label`s, and removal renders the empty-state CTA.

- [x] **2.3 Account Dashboard & Settings (`/account/dashboard`, `/account/settings`)**
  - **Step:** Inspect `/account/dashboard` summary metrics, update profile fields / shipping address / password (and avatar if implemented) in `/account/settings`, reload page, and re-verify persisted values.
  - **Expected:** Validation errors surface cleanly, valid updates persist in Supabase `profiles` / auth metadata, and reload reflects updated state.
  - **Result (`2026-12-17`):** **Fixed & Re-tested:** Profile update + Shipping Address save (`POST /rest/v1/addresses` `201`) persist across reload, and `Change Password` renders inline validation. Removed nested `<main>` from `src/app/(routes)/(pages)/account/layout.tsx`; live re-test at `1440×900` confirmed `main` landmark count `=== 1`, `nav[aria-label="Mobile navigation"]` hidden (`isVisible() === false`), and desktop `AccountSidebar` visible (`260px`). _(Note: Profile/address forms continue gating invalid/empty inputs via disabled submit buttons.)_

- [x] **2.4 Standalone Cart Page & Checkout edge cases (`/shopping-cart`, `/shopping-cart/checkout`)**
  - **Step:** Open `/shopping-cart` full page, adjust quantities / remove items, navigate directly to `/shopping-cart/checkout` with an empty cart, and submit the checkout form with empty/invalid fields (email, phone, address).
  - **Expected:** Standalone cart page matches cart state, empty cart checkout blocks order submission cleanly or redirects, and invalid form inputs show field-level Zod/React Hook Form validation errors.
  - **Result (`2026-12-17`):** **Fixed & Re-tested:** Standalone `/shopping-cart` quantity `+`/`-`, remove item, subtotal updates, and reload persistence pass (`Rp 44.000`); invalid checkout form inputs show Zod errors with `0` `POST /api/orders` calls. Updated `CheckoutComponent.tsx` to render a `"Your cart is empty"` card + `"Browse Products"` (`/shop`) CTA when cart is empty; live re-test confirmed the empty card renders instead of the disabled checkout form (`0` `Complete Order` buttons).

---

## Phase 3 — Mobile E2E, Edge Cases & Legacy Leftovers (Medium Priority)

- [ ] **3.1 Mobile E2E (`390×844`)**
  - **Step:** Run full flow on mobile viewport (`390×844`): Home → Add to Cart → Cart Drawer → Checkout (Simulated Instant Checkout) → `/account/orders-history`.
  - **Expected:** Zero horizontal overflow (`scrollWidth <= innerWidth`), Cart Drawer fits viewport cleanly, and action buttons are not obscured by the mobile bottom navigation bar.

- [ ] **3.2 Search, filter combinations & 404 states**
  - **Step:** Test `/shop` with non-matching search query, combined filters (category + min/max IDR range + sort + pagination), and invalid `/shop/[categorySlug]` or `/shop/[categorySlug]/[productSlug]` URLs.
  - **Expected:** Empty search shows helpful empty state, combined filters preserve URL params and paginate accurately, and unknown slugs render `src/app/not-found.tsx` cleanly.

- [ ] **3.3 Legacy route audit**
  - **Step:** Inspect usage and references to `src/app/(routes)/(auth)/(provider)/connect/[provider]/redirect/page.tsx` and `src/app/(routes)/(pages)/shopping-cart/checkout/(after-checkout)/success/page.tsx`.
  - **Expected:** Confirm whether each route is intentionally wired (e.g., Supabase OAuth callback uses `/auth/callback`, simulated/Midtrans checkout uses `/complete` or `/success`); remove or document dead routes after confirmation.

- [ ] **3.4 Dead navigation links (`/about`, `/contact`, `/logout`)**
  - **Step:** Search codebase for links to `/about`, `/contact`, and `/logout` that currently trigger passive `404` RSC prefetches.
  - **Expected:** Implement minimal target pages/handlers or replace/remove dead links so navigation emits zero `404` prefetches.

- [ ] **3.5 Local legacy `.svg` seed asset cleanup**
  - **Step:** Verify whether the 22 remaining `.svg` files in `supabase/seed-assets/` (`6` in `categories/*.svg`, `16` in `products/*.svg`) are referenced by `supabase/seed.sql` or any scripts.
  - **Expected:** Delete unreferenced legacy `.svg` files (only after explicit user confirmation) so local seed assets match active `.webp` Storage assets.

- [ ] **3.6 Dependency & environment hygiene**
  - **Step:** Run `npm audit --omit=dev`, compare `.env.example` against all `process.env.*` usages in `src/`, and inspect `next build` client chunks for secret exposure.
  - **Expected:** Document/remediate critical or high vulnerabilities, ensure `.env.example` lists every required variable without real values, and confirm `SUPABASE_SERVICE_ROLE_KEY` or private secrets never appear in client bundles.

---

## Phase 4 — Polish & Production-Grade Checks (Optional / Low Priority)

- [ ] **4.1 Lighthouse / Core Web Vitals audit**
  - **Step:** Run Lighthouse (desktop + mobile) against production server (`npm run start`) on `/`, `/shop`, and a PDP—paying close attention to TTFB/LCP/CLS on `/` due to `export const dynamic = 'force-dynamic'` + `cache: 'no-store'`.
  - **Expected:** Baseline scores and bottlenecks recorded; no severe CLS or blocking asset issues.

- [ ] **4.2 Automated test scripts & coverage**
  - **Step:** Add `"test": "tsx --test src/**/*.test.ts"` (or specific paths) and `"typecheck": "tsc --noEmit"` scripts to `package.json`, plus unit tests for order payload validation and currency/discount formatters.
  - **Expected:** `npm run typecheck` and `npm test` execute cleanly in CI or local verification.

- [ ] **4.3 Minor UI polish**
  - **Step:** Fix dev-only React `forwardRef` warning in `NavigationDesktopMenu.tsx` and optionally add a `Simulated` payment badge to `/account/orders-history` list rows.
  - **Expected:** Clean browser console during dev and clearer order list labeling.

- [ ] **4.4 Fresh DB reproducibility check (requires confirmation)**
  - **Step:** Run `supabase db reset` (only after explicit user confirmation) to verify migrations + `supabase/seed.sql` bootstrap cleanly from scratch.
  - **Expected:** Migrations and seed apply cleanly with zero manual SQL patching required.

- [ ] **4.5 Staging / preview smoke test & Midtrans Sandbox**
  - **Step:** Deploy `development` to preview/staging (e.g., Vercel), configure staging env + Midtrans Sandbox keys, and re-run login, cart, and checkout flows over HTTPS.
  - **Expected:** Auth cookies, SSR pages, image optimization, and Midtrans callback/webhook flow work end-to-end on the deployed domain.

---

## Phase 5 — Release Sign-Off

- [ ] **5.1 Final quality gates**
  - **Step:** Run:
    - `npx prettier --single-quote --trailing-comma es5 --check` on changed files
    - `npx tsc --noEmit`
    - `npm run lint`
    - `npx tsx --test src/lib/checkout/orderPricing.test.ts`
    - `npm run build`
  - **Expected:** Zero warnings, zero type/lint errors, all unit tests passing, clean production build.

- [ ] **5.2 Test data cleanup (optional)**
  - **Step:** Decide whether to keep or remove Order `#2` (`demo@orago.store`) and any secondary test accounts/orders created during Phase 1–3 verification.
  - **Expected:** Database reflects clean demo/production baseline.

- [ ] **5.3 Release Pull Request (`development` -> `main`)**
  - **Step:** Commit any verification fixes on a feature/chore branch via PR to `development`, verify `development` checks pass, then open and merge release PR from `development` into `main`.
  - **Expected:** `main` includes the complete revived Next.js + Supabase storefront.

---

## Findings & Execution Log

| ID    | Phase   | Status                        | Finding / Evidence                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Action Taken                                                                                                  |
| :---- | :------ | :---------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------ |
| `1.1` | Phase 1 | ✅ Pass (Fixed)               | Guest guards (`307` -> `/login`) and `/login`, `/register`, `/forgot-password`, `/account` redirects (`307` -> `/account/dashboard`) work; `/reset-password` now returns HTTP `200` for authenticated/recovery sessions after removing it from `LOGIN_PATHS`.                                                                                                                                                                                                                                                | Fixed in `src/middleware.ts` (`fix/phase1-auth-orders-guards`) & re-tested                                    |
| `1.2` | Phase 1 | ✅ Pass (1 Auth WARN, 7 INFO) | `get_advisors` (`security`): `0` RLS errors; 1 `WARN` (`auth_leaked_password_protection` disabled — [remediation](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection)). `get_advisors` (`performance`): `0` missing indexes; 7 `INFO` (`0005_unused_index` on `user_carts`, `saves`, `order_items`, `ratings`, `products`, `categories`, `sliders` — [remediation](https://supabase.com/docs/guides/database/database-linter?lint=0005_unused_index)). | Verified clean RLS posture; Auth WARN logged for dashboard toggle                                             |
| `1.3` | Phase 1 | ✅ Pass                       | `anon` sees `0` rows on all 7 private tables and `16` products / `6` categories. Temp User B sees `0` rows for `demo@orago.store` or Order `#2`, updates `0` cross-tenant `profiles`, and gets HTTP `403` (`42501`) on direct `orders` insert.                                                                                                                                                                                                                                                               | Verified & cleaned up temp User B                                                                             |
| `1.4` | Phase 1 | ✅ Pass (Fixed)               | Pass A (`ENABLE_SIMULATED_CHECKOUT` unset in prod): `simulated` returns `403` with cart preserved. Pass B (`ENABLE_SIMULATED_CHECKOUT=true`): unauth -> `401`, `items: []` -> `400`, empty `user_carts` -> `409`, tampered qty/price (`99`/`1`) on DB qty `1` -> `201` (`39000`) with cart cleared, concurrent `Promise.all` double-submit -> `1 × 201` + `1 × 409`. `11/11` unit tests pass.                                                                                                                | Fixed in `src/app/api/orders/route.ts` & `src/lib/checkout/orderPricing.ts`; test orders `#7`–`#8` deleted    |
| `1.5` | Phase 1 | ✅ Pass                       | Live webhook calls (invalid JSON, missing/empty/forged `signature_key`) failed closed with HTTP `500` (`MIDTRANS_SERVER_KEY is not configured.`); Order `#2` remained intact (`PAID`, `183000`). Unit checks on `verifyMidtransSignature` + `computeMidtransSignature` passed `4/4`.                                                                                                                                                                                                                         | Verified; re-test live `400`/`401` if `MIDTRANS_SERVER_KEY` is enabled for Target B                           |
| `2.1` | Phase 2 | ✅ Pass (Fixed)               | `/login` & `/reset-password` pass; both `AccountSidebar.tsx` and header `UserSidebar.tsx` logout buttons now clear Supabase sessions, close drawer, redirect to `/login`, block `/account/dashboard`, and emit `0` `/logout` `404` requests. (`/register` & `/forgot-password` error toasts verified; live email delivery requires a non-reserved domain/SMTP in Target B.)                                                                                                                                  | Fixed in `AccountSidebar.tsx` & `UserSidebar.tsx` & re-tested                                                 |
| `2.2` | Phase 2 | ✅ Pass (Fixed)               | Guest redirect, card/PDP saves, reload persistence, and delete pass. `WishlistSidebar.tsx` heading (`Wishlist`), `/shop/<category>/<slug>` links (`0` `/product/...` `404` prefetches), and drawer closing on `View Wishlist` verified; `WishlistTable.tsx` action `aria-label`s and empty-state `"Your wishlist is empty"` + `"Browse Products"` CTA verified.                                                                                                                                              | Fixed in `WishlistSidebar.tsx`, `WishlistTable.tsx`, `RemoveWishlistButton.tsx`, `CartButton.tsx` & re-tested |
| `2.3` | Phase 2 | ✅ Pass (Fixed)               | Profile/address updates persist across reload; `Change Password` renders inline validation; removed nested `<main>` in `account/layout.tsx`. Live `1440×900` re-test confirmed `main` landmark count `=== 1`, mobile bottom nav hidden, and desktop `AccountSidebar` visible (`260px`). _(Profile/address forms gate invalid/empty input via disabled buttons.)_                                                                                                                                             | Fixed in `account/layout.tsx` & re-tested                                                                     |
| `2.4` | Phase 2 | ✅ Pass (Fixed)               | Standalone `/shopping-cart` `+`/`-`/delete/reload persistence (`Rp 44.000`) & checkout Zod validation pass; empty-cart `/shopping-cart/checkout` now displays `"Your cart is empty"` + `"Browse Products"` CTA instead of disabled checkout form.                                                                                                                                                                                                                                                            | Fixed in `CheckoutComponent.tsx` & re-tested                                                                  |

### Phase 1 Recommended Fixes

1. ✅ **Done (`1.1`):** Removed `/reset-password` from `LOGIN_PATHS` in `src/middleware.ts` so password-recovery sessions can access `/reset-password`.
2. ✅ **Done (`1.4`):** Updated `src/app/api/orders/route.ts` & `src/lib/checkout/orderPricing.ts` to atomically claim `user_carts` items (preventing empty-cart orders and concurrent double-submits, restoring cart rows on downstream failures) and gate `checkoutMode === 'simulated'` behind `isSimulatedCheckoutEnabled()` (documented in `.env.example`).
3. **Supabase Auth Dashboard (`1.2`):** Enable **Leaked Password Protection** under Auth password settings before Target B (Production) sign-off.

### Phase 2 Recommended Fixes

1. ✅ **Done (`2.1`, overlaps `3.4` `/logout`):** Replaced `<Link href="/logout">` in `src/components/parts/Navbar/AccountSidebar/AccountSidebar.tsx` with a real `signOut` action button redirecting to `/login`, and updated `UserSidebar.tsx` to wrap Logout in `<SheetClose>` and redirect to `/login`.
2. ✅ **Done (`2.2`):** Fixed `WishlistSidebar.tsx` (`"Wishlist"` title, `/shop/<category>/<slug>` links, drawer closing), added empty-state UI + CTA in `WishlistTable.tsx`, and added descriptive `aria-label`s to `CartButton` & `RemoveWishlistButton`.
3. ✅ **Done (`2.3`, `2.4`):** Replaced nested `<main>` in `src/app/(routes)/(pages)/account/layout.tsx` with `<div>` (verified desktop `AccountSidebar` visible & mobile nav hidden at `1440×900`) and added empty-cart CTA card in `CheckoutComponent.tsx`.
4. **Remaining Optional / Target B Item (`2.1`):** Verify `/register` & `/forgot-password` email delivery with a non-reserved email domain if testing live SMTP/email confirmation in Target B. (`/about` & `/contact` passive `404` prefetches remain tracked in `3.4`.)
