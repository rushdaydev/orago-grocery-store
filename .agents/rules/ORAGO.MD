# Project Rules: Orago Grocery Store

## 1. Project Overview & References

- **Project:** Orago Grocery Store (`orago-grocery-store`) — personal e-commerce web application.
- **Project Docs:** Read `docs/roadmap.md` and `docs/code-review-tasks.md` for existing context and planned tasks before making structural changes.
- **Spec Stage:** Keep feature/task specs in `docs/` before implementing multi-file changes.

## 2. Tech Stack & Tooling

- **Framework:** Next.js (App Router) + TypeScript.
- **Styling & UI Primitives:** Tailwind CSS (`tailwind.config.ts`, `src/assets/styles/globals.css`) and `shadcn/ui` (`components.json`, `src/components/ui/*`).
- **Backend, Auth & Storage:** Supabase (`src/lib/supabase/*`, `supabase/migrations/*`, `supabase/seed.sql`).
- **Data Fetching & State:** Query layer in `src/query/*` with `src/lib/queryClient/index.ts`, plus React Context in `src/context/*`.
- **Payments:** Midtrans Snap (`src/lib/checkout/midtrans.ts`, `src/hooks/useSnapPay.ts`).
- **Validation & Testing:** Shared schemas in `src/lib/validation/index.ts`; unit tests colocated with logic (e.g., `src/lib/checkout/orderPricing.test.ts`).
- **Scripts:** Always inspect `package.json` first to verify the package manager, test runner, lint, and build scripts before running commands.

## 3. Architecture & Directory Boundaries

- `src/app/(routes)/(auth)/*` & `src/app/(routes)/(pages)/*`: Keep `page.tsx` and `layout.tsx` thin; delegate page composition to `src/components/pages/*`.
- `src/app/api/*` & `src/app/auth/callback/route.ts`: Server-side route handlers only. Validate all incoming request payloads at the boundary.
- `src/components/pages/*`: Page-level layouts and composition.
- `src/components/parts/*`: Feature and domain components.
- `src/components/ui/*`: Reusable UI primitives.
- `src/repositories/*`: Single layer for direct Supabase queries. Do not call Supabase directly from UI components.
- `src/query/*`: Query and mutation hooks wrapping `src/repositories/*`.
- `src/lib/*`: Pure utilities, Supabase clients, checkout/pricing helpers, constants, and validation schemas.
- `src/types/*`: Shared type definitions.

## 4. Supabase Rules

- **Client Boundaries:**
  - `src/lib/supabase/client.ts`: Client Components only.
  - `src/lib/supabase/server.ts` & `src/lib/supabase/public.ts`: Server Components and Route Handlers.
  - `src/lib/supabase/middleware.ts`: Used exclusively by `src/middleware.ts`.
  - `src/lib/supabase/admin.ts`: Privileged server-only routes (e.g., webhooks). Never import in client code.
- **Migrations & Schema:** All schema, trigger, RLS, and storage bucket changes must be added as new SQL files under `supabase/migrations/` and require confirmation before running against a database.
- **Generated Types:** Treat `src/types/database.types.ts` as generated output; keep it in sync with migrations rather than making arbitrary manual edits.

## 5. Checkout, Concurrency & Payment Safety

### Server-Side Integrity

- **Server-Side Pricing:** Compute and verify all item prices, discounts, shipping, and order totals strictly on the server via `src/lib/checkout/orderPricing.ts` inside `src/app/api/orders/route.ts`. Never trust client-submitted prices, totals, or cart snapshots.
- **Database Snapshot:** Read active product prices, stock, and cart items from Supabase inside the order creation flow so mutations from another tab cannot corrupt the order.

### Race Conditions & Atomic Mutations

- **No Check-Then-Act in JS for Stock:** Never validate stock with a separate `SELECT` followed by an `UPDATE` in application code. Perform stock deduction, order creation, and stock restoration atomically in PostgreSQL (e.g., via a Supabase RPC/SQL function using row locking `SELECT ... FOR UPDATE` or conditional `UPDATE ... WHERE stock >= qty`).
- **Order Creation Idempotency:** Guard `src/app/api/orders/route.ts` against duplicate submissions (e.g., via an idempotency key or unique constraint on pending checkout/request IDs) and lock submit buttons in `CheckoutComponent.tsx` while a request is in flight.
- **Single-Run Stock Restoration:** Only restore stock when an order transitions atomically from a stock-reserved status to `cancelled`, `expired`, or `failed` so duplicate cancellations cannot inflate stock.

### Midtrans Webhook & State Machine

- **Webhook as Source of Truth:** Treat `src/app/api/payments/midtrans-webhook/route.ts` as the authoritative source for payment status updates. Never mark an order as paid solely from client-side Snap callbacks or redirect pages (`/shopping-cart/checkout/success`, `/complete`).
- **Signature & Payload Verification:** Verify the Midtrans signature key and match `order_id` and `gross_amount` against the persisted order before updating status.
- **Idempotent & Monotonic Transitions:** Enforce an explicit order status state machine. Ignore duplicate notifications and reject backward transitions (e.g., never downgrade a `paid`/`settled` order back to `pending`).
- **Pending-Safe Redirect UI:** Design post-checkout pages to handle cases where the user lands before the webhook arrives (show pending/verifying state and refetch status cleanly).

### Verification

- **Tests First:** Any change to pricing, stock locking, order creation, or Midtrans webhook handling requires unit tests covering normal flows, duplicate requests, invalid signatures, and out-of-order status transitions before modifying implementation.

## 6. Repo-Specific Constraints

- **Existing Naming Quirks:** Do not rename legacy files outside the active task scope (e.g., `src/repositories/order/type.ts`, `src/repositories/save/type.ts`, `src/components/parts/Form/type.ts`, `src/lib/constants/FooterLink.ts`). Follow project naming standards for all newly created files.
- **Potential Legacy Routes:** Do not delete `src/app/(routes)/(auth)/(provider)/connect/[provider]/redirect/page.tsx` without verifying references and getting explicit confirmation.
- **Catalog Assets:** Use `scripts/upload-catalog-assets.mjs` and `supabase/seed-assets/*` conventions when updating seeded catalog media.
- **Effects & Data Flow:** Avoid adding `useEffect` for data fetching or derived state that belongs in Server Components or `src/query/*`.
