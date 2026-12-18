# Visual Audit & Stitch Parity Task Breakdown

Visual and structural UI audit of the running storefront against the Google Stitch reference screens and [ui-redesign-spec.md](./ui-redesign-spec.md).

## Audit Metadata

- **Branch:** `feat/ui-redesign-phase-1`
- **Live Target:** `http://localhost:3000` (`1440×900` desktop, `390×844` mobile)
- **Stitch Reference Project:** `Orago Organic Grocer Storefront` (`projects/7266349292014628124`)
  - `Orago — Organic Grocery Store` (`1440px` desktop homepage)
  - `Orago — Fresh Organic Produce Catalog` (`1440px` desktop `/shop`)
  - `Orago — Organic Baby Spinach (250g)` (`1440px` desktop PDP)
  - `Orago — Shopping Cart Drawer (420px)`
  - `Orago — Distraction-Free Checkout` (`1440px` desktop `/shopping-cart/checkout`)
  - `Orago — Mobile Storefront` (`390px` mobile)
- **Spec Reference:** [ui-redesign-spec.md](./ui-redesign-spec.md) (and [roadmap.md](./roadmap.md) for Demo Shopper flow)

---

## Design System Baseline (Verified Passing)

- **Color Palette:** Consistent adherence to Warm Alabaster (`#FAF9F6`) canvas, Pure White (`#FFFFFF`) elevated cards, Warm Linen (`#F3F1EC`) image frames/category tiles/story cards, Deep Forest Green (`#1B4332`) announcement bar and primary CTAs, Warm Terracotta (`#C25934`) discount pills and cart count badges, Deep Charcoal (`#1C1F1D`) primary ink, Warm Stone (`#E7E5DF`) 1px borders, and Dark Charcoal (`#161A17`) footer with `#D6D3CD` links.
- **Typography:** `Fraunces` editorial serif headings (`H1`/`H2`) and `Plus Jakarta Sans` UI/body/tabular `IDR` (`Rp`) prices render properly across audited pages.
- **Core Assets & Runtime:** Product and category images load cleanly on homepage, `/shop`, and direct-loaded PDP with zero main console errors. Cart drawer width matches the `420px` Stitch specification.

---

## Audit Findings (Current vs. Expected)

### P0 — Critical (Blocking UX, Layout, or Stitch Parity)

- **P0-1: Mobile horizontal overflow (`+188px`: `578px` vs `390px` viewport)**
  - **Files:** `src/components/pages/Shop/index.tsx`, `src/components/parts/Navbar/Header.tsx`, `src/components/parts/Product/CardProduct.tsx`, `src/components/parts/Product/ProductList.tsx`
  - **Current:** `/shop` and `/shop/organic-vegetables` render at `578px` width on a `390px` viewport (and `/` expands to `578px` on scroll), caused by unwrapping filter/sort/show toolbar controls, wide 2-column cards, and the single-line announcement bar.
  - **Expected:** Zero horizontal overflow (`scrollWidth <= innerWidth`) across `375px`, `390px`, `768px`, `1024px`, and `1440px`, with wrapped toolbar controls and responsive 2-column grid sizing.

- **P0-2: Blank body on client-side navigation from `/shop` to Product Detail Page**
  - **Files:** `src/app/(routes)/(pages)/shop/[categorySlug]/[productSlug]/page.tsx`, `src/components/pages/ProductDetails/index.tsx`, `src/components/parts/Product/CardProduct.tsx`
  - **Current:** Clicking a product card (e.g., `Organic Baby Spinach`) on `/shop` transitions the URL to `/shop/organic-vegetables/organic-baby-spinach`, but the main content area between breadcrumb and footer renders empty (`h1Count: 0`) until a full page reload.
  - **Expected:** Seamless client-side route transitions render the full 12-column PDP gallery, buy box, and tabs immediately without requiring a browser refresh.

- **P0-3: Guest `+ Add` / `Add to Cart` behavior blocks inline stepper & Cart Drawer verification**
  - **Files:** `src/components/parts/Product/CardProduct.tsx`, `src/components/parts/Product/ProductDetail.tsx`, `src/components/parts/CartButton.tsx`, `src/components/parts/ShoppingCart/ShoppingCartSidebar.tsx`
  - **Current:** Clicking `+ Add` on a product card as a guest immediately redirects to `/login`, while clicking `Add to Cart` on the PDP fails silently (cart count remains `0` with no toast, feedback, or redirect). Consequently, the inline `- qty +` card stepper and populated `420px` Cart Drawer state are unreachable for unauthenticated visitors.
  - **Expected:** Consistent cart behavior across cards and PDP (either guest cart persistence or clear toast + login prompt on both), and once items are in the cart, `+ Add` transitions to a Deep Forest Green (`#1B4332`) inline `- qty +` stepper while the `420px` Cart Drawer displays item rows, free-shipping progress bar (`Rp 250.000` threshold), sticky subtotal, and `Proceed to Checkout`.

- **P0-4: Checkout gated behind `/login` with no Demo Shopper card**
  - **Files:** `src/components/pages/Auth/index.tsx`, `src/components/parts/Form/SigninForm.tsx`, `src/components/pages/Checkout/index.tsx`, `src/components/parts/Checkout/CheckoutComponent.tsx`
  - **Current:** Navigating to `/shopping-cart/checkout` redirects to `/login`, which currently has no Demo Shopper credentials or one-click demo login card, preventing quick audit of the Distraction-Free Checkout flow.
  - **Expected:** Include an optional one-click Demo Shopper card on `/login` (per `ui-redesign-spec.md` & `roadmap.md`) so users/reviewers can authenticate and access `/shopping-cart/checkout` (minimal checkout header, 3-step indicator `Shipping -> Payment -> Confirmation`, Midtrans vs. `Simulated Demo Checkout` radio cards, and sticky Order Summary).

- **P0-5: Lorem Ipsum placeholder copy in Homepage Customer Stories**
  - **Files:** `src/lib/constants/testimonial.json`, `src/components/parts/Testimonial/Testimonial.tsx`
  - **Current:** All three testimonial cards (`Brooke Haney`, `Martina Bass`, `Abigail Finley`) render Latin placeholder copy (`"nisi. Cum sociis natoque penatibus et magnis dis parturient montes..."`).
  - **Expected:** Authentic English customer stories referencing fresh dawn harvests, Jakarta/Kemang delivery, and certified organic produce.

---

### P1 — Major (Stitch Alignment, Accessibility, and Brand Consistency)

- **P1-1: Mobile Header layout differs from Stitch `390px` storefront**
  - **Files:** `src/components/parts/Navbar/Header.tsx`, `src/components/parts/Navbar/MainNavigation.tsx`, `src/components/parts/LiveSearch/Searchbar.tsx`
  - **Current:** Mobile top bar omits the Orago brand mark and squeezes the search input inline, truncating the placeholder to `"Search orga"`.
  - **Expected:** Match the Stitch `390px` layout: compact sticky top bar (`[Hamburger 44×44]` — `[Centered Orago leaf-in-O + ORAGO]` — `[Search trigger + Cart icon with terracotta badge]`) with a full-width rounded search bar directly below the header.

- **P1-2: Mobile Bottom Navigation `Account` misaligned & touch targets below `44×44px`**
  - **Files:** `src/components/parts/Navbar/Bottombar.tsx`, `src/components/parts/Product/CardProduct.tsx`, `src/components/parts/SaveProductButton.tsx`
  - **Current:** `Account` sits noticeably lower than `Home`, `Shop`, `Wishlist`, and `Orders` (rendered as a `40×40px` `<button>` with its label outside/below vs. `56×48.5px` `<Link>` items). Mobile `+ Add` (`70×36px`) and Wishlist heart (`36×36px`) also fall below the `44×44px` minimum touch target.
  - **Expected:** Vertically aligned bottom nav items with uniform hit areas and `>= 44×44px` mobile touch targets across card actions and nav controls.

- **P1-3: Broken/mismatched category and Hero CTA links**
  - **Files:** `src/components/pages/Home/index.tsx`, `src/lib/constants/FooterLink.ts`, `supabase/seed.sql`
  - **Current:** The left Dual Editorial Banner (`"The Kemang Harvest Box"`, `cta: '/shop/vegetables'`) and footer category links point to `/shop/vegetables` (0 items) and `/shop/fruits`, while hero slider CTAs in `supabase/seed.sql` point to `/products?category=...` instead of `/shop`.
  - **Expected:** All storefront and seed links resolve to valid `/shop`, `/shop/organic-vegetables`, `/shop/fresh-fruits`, and `/shop/dairy-eggs` routes.

- **P1-4: Off-brand courier photograph in PDP `Description` tab**
  - **Files:** `src/components/parts/Product/AdditionalProductDetail/AdditionalDescription.tsx`, `public/images/courier.webp`
  - **Current:** `/images/courier.webp` depicts a Grab rider with a Malaysian flag patch handing over a single-use plastic bag, clashing with Orago's Kemang, Jakarta organic eco positioning.
  - **Expected:** Morning-daylight editorial delivery or kraft-paper/wooden-crate organic produce visual aligned with Orago brand photography.

- **P1-5: Raw hex color string in PDP `Nutrition & Origin` tab**
  - **Files:** `src/components/parts/Product/AdditionalProductDetail/AdditionalInformation.tsx`
  - **Current:** Renders `Color: #FFFBEB` alongside Weight/Type/Category without meaningful farm origin or nutrition details.
  - **Expected:** Replace raw hex output with curated farm origin (Lembang / Cipanas / Bedugul), harvest freshness window, storage notes, and nutrition summary.

- **P1-6: Multiple `<h1>` elements on PDP (`h1Count: 3`)**
  - **Files:** `src/components/parts/Product/AdditionalProductDetail/AdditionalDescription.tsx`
  - **Current:** Promo cards inside the `Description` tab (`"18% Discount"`, `"Organic"`) use `<h1>` tags.
  - **Expected:** Strictly one `<h1>` per page (the main product title); promo highlight cards use `<h3>` or `<p>`.

- **P1-7: Misleading 5-star rating display for `0 verified reviews` on PDP**
  - **Files:** `src/components/parts/Product/ProductDetail.tsx`
  - **Current:** Displays 5 filled gold stars next to `"(0 verified reviews)"`.
  - **Expected:** Render unfilled/muted stars or a clean `"No reviews yet"` label when `reviewCount === 0`.

- **P1-8: Low contrast on `"Forgot password?"` link on `/login`**
  - **Files:** `src/components/parts/Form/SigninForm.tsx`
  - **Current:** Rendered in very faint light gray against `#FFFFFF`, falling well below WCAG AA `4.5:1`.
  - **Expected:** Use high-contrast token (`text-primary` `#1B4332` or `text-muted-foreground` `#575B57`) with clear hover/focus states.

---

### P2 — Minor (Polish & Semantic HTML)

- **P2-1: Storefront copy & metadata typos**
  - **Files:** `src/app/(routes)/(pages)/page.tsx`, `src/components/parts/Category/TopCategoryList.tsx`
  - **Action:** Fix `<title>` typo `"Best place for every oganic food"` → `"Best place for every organic food"` and pluralization `"1 items"` → `"1 item"`.

- **P2-2: Heading tags nested inside `<button>` elements**
  - **Files:** `src/components/pages/Shop/index.tsx` (or filter/sort triggers), `src/components/parts/Form/SigninForm.tsx`
  - **Action:** Replace `<h2>` nested inside `<button>` in `/shop` (`Sort by`, `Show`) and `/login` (`Sign in`) with `<span>` styled identically.

- **P2-3: PDP thumbnail strip, SKU, empty review spinner & related grid balance**
  - **Files:** `src/components/parts/Product/ProductDetail.tsx`, `src/components/parts/Product/AdditionalProductDetail/CustomerFeedback.tsx`, `src/components/pages/ProductDetails/index.tsx`
  - **Action:** Show `#F3F1EC` thumbnail frame and product SKU even for single-image items, avoid infinite/redundant loading spinner on `Customer Reviews (0)`, and render up to 4 related items for balanced 4-column desktop rows.

- **P2-4: Desktop sticky header width stability & editorial banner framing**
  - **Files:** `src/components/parts/Navbar/Header.tsx`, `src/components/parts/Navbar/MainNavigation.tsx`, `src/components/parts/Banner.tsx`
  - **Action:** Ensure sticky header container maintains consistent full container width across scroll/focus states (no search placeholder clipping) and refine the left editorial banner image crop/scrim so bottom-left text sits cleanly over calm backdrop.

---

## Step-by-Step Execution Tasks

### Batch 1 — Critical & Structural Fixes (P0)

- [x] **1.1 Fix mobile horizontal overflow (`+188px` → `0px`)**
  - Added `overflow-x-clip` on `<main>`, `min-w-0` + responsive padding on `CardProduct`, and stacked mobile `<CardFooter>` (`flex-col sm:flex-row`) so 2-column mobile grids fit cleanly inside `390px`.
  - **Verified:** `375px` content width inside `390px` viewport (`0` overflowing elements) on `/`, `/shop`, and `/shop/organic-vegetables`.
- [x] **1.2 Fix blank PDP on client-side navigation from `/shop`**
  - Removed `next/dynamic` around the async Server Component `ProductDetails` in `src/app/(routes)/(pages)/shop/[categorySlug]/[productSlug]/page.tsx` and added `notFound()` + safe category guards in `ProductDetails/index.tsx`.
  - **Verified:** Clicking `Organic Baby Spinach` from `/shop` transitions cleanly and renders the full PDP immediately without reload.
- [x] **1.3 Standardize guest `+ Add` / `Add to Cart` UX & verify inline stepper**
  - Added `showStepperWhenInCart` inline `- qty +` Deep Forest Green stepper + mutation error toasts in `CartButton.tsx` and explicit `"Sign in required"` toast + `/login` redirect when unauthenticated.
  - **Verified:** Guest `Add to Cart` on PDP shows toast and redirects to `/login` (authenticated inline stepper & populated Cart Drawer check pending in Batch 3).
- [x] **1.4 Add Demo Shopper card on `/login` & unblock Checkout verification**
  - Added conditional Demo Shopper quick-login card in `SigninForm.tsx` (activates when `NEXT_PUBLIC_DEMO_EMAIL` and `NEXT_PUBLIC_DEMO_PASSWORD` are set in `.env.local`), fixed `"Forgot password?"` contrast (`text-primary`), and replaced `<h2>` inside `<button>` with `<span>`.
  - **Verified:** `/login` contrast & `<span>` semantics verified in browser (1-click Demo Shopper + Checkout audit pending env vars in Batch 3).
- [x] **1.5 Replace Lorem Ipsum in Customer Stories**
  - Updated `src/lib/constants/testimonial.json` with realistic Jakarta/Kemang organic grocery reviews matching the Modern Organic Editorial tone.
  - **Verified:** Real English stories (`Nadia Kusuma`, `Daniel Hartono`, `Maya Pratama`) render on `/` with zero Lorem Ipsum.
- [x] **1.6 Align Homepage Hero Bento & Monochrome Icons with Stitch**
  - Replaced old `/icons/logo.svg` in `LogoCompany.tsx` with the inline Stitch monochrome leaf-in-O SVG (`#1B4332` on light, `#FAF9F6` on dark).
  - Replaced old category clipart icons in `TopCategoryList.tsx` with monochrome Phosphor icons (`react-icons/pi`) and fixed `"1 item"` singularization.
  - Standardized `WishlistSidebar.tsx` (`PiHeart`) and `MobileSidebar.tsx` (`PiList`) to Phosphor icons.
  - Refactored `HeroSlider.tsx` into the Stitch 12-column Editorial Split + 3-Photo Bento composition with floating certification badge, and fixed left banner link (`/shop/organic-vegetables`) in `Home/index.tsx`.
  - **Verified:** Desktop `1440×900` and Mobile `390×844` render Bento Hero, monochrome logo, and category Phosphor icons cleanly with `0` console errors and `0` horizontal overflow.

### Batch 2 — Visual Polish & Stitch Alignment (P1 & P2)

- [x] **2.1 Align Mobile Header with Stitch `390px` design**
  - Updated `MainNavigation.tsx` and `Searchbar.tsx` so mobile renders `[Hamburger]` — `[Centered Orago Logo]` — `[Wishlist + Cart]` in the compact top bar with the full-width rounded pill search bar cleanly below (`"Search organic produce, pantry..."`).
- [x] **2.2 Align Mobile Bottom Nav & enforce `44×44px` touch targets**
  - Updated `UserSidebar.tsx` (`compactLabel="Account"`, Phosphor icons) and `Bottombar.tsx` so all 5 bottom nav items share identical baseline alignment; updated mobile `SaveProductButton` and `CartButton` (and stepper) to `44×44px` minimum hit targets.
- [x] **2.3 Fix remaining broken category links & Hero CTA routes**
  - Updated `/shop/vegetables` → `/shop/organic-vegetables` and `/shop/fruits` → `/shop/fresh-fruits` in `FooterLink.ts`, and updated `/products?category=...` hero CTAs in `supabase/seed.sql` to `/shop` & `/shop/<category>`.
- [x] **2.4 Clean up PDP content, semantics, and imagery**
  - Replaced `courier.webp` and demoted promo `<h1>`s in `AdditionalDescription.tsx`, replaced raw `#FFFBEB` with structured farm origin & freshness rows in `AdditionalInformation.tsx`, added explicit empty state & fixed `<h1>` in `CustomerFeedback.tsx`, and added SKU + `No reviews yet` state + single-image `#F3F1EC` thumbnail in `ProductDetail.tsx`.
- [x] **2.5 Remaining copy, semantic button, and header/banner polish**
  - Fixed `"oganic"` `<title>` typo in `src/app/(routes)/(pages)/page.tsx`, replaced `<h2>` inside `<button>` with `<span>` in `SortPeriod.tsx` and `LimitSizeProduct.tsx`, and deepened gradient scrim in `Banner.tsx`.
- [x] **2.6 Align `/shop` catalog layout, breadcrumb, active filters, sort bar & scrollable filter sidebar with Stitch**
  - Tightened `BreadcrumbPath.tsx` (`pt-5 pb-1.5`, `"Home / ..."` slash separator) so gap to `H1` is `18px`.
  - Moved `ActiveFilter.tsx` inline into the header block (hidden when empty; renders Warm Linen pills + Terracotta `Clear all` when active).
  - Updated `SortPeriod.tsx` (`Most Popular`, `Newest`, `Price: Low to High`, `Price: High to Low`), `LimitSizeProduct.tsx` (`12/16/20 per page`), and `src/repositories/products/index.ts` inside the Top Utility Bar card above the 3-column grid.
  - Redesigned `FilterSidebar.tsx` (circular category checkboxes with tabular counts, dual-thumb Min/Max price slider + Min/Max IDR inputs, Product Type pills, Minimum Rating radio list, `Apply Filters`) and added independent sidebar scrolling (`lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:overscroll-contain`) in `Shop/index.tsx`.
  - **Verified:** Desktop `1440×900` (`18px` breadcrumb gap, independent sidebar scroll `-153px` while outer `window.scrollY === 0`, active filter chips, working `Price: Low to High` sort) and Mobile `390×844` (`0px` horizontal overflow).
- [x] **2.7 Post-Batch 2 PDP, Navbar Icon, Card Proportion & Asset Cleanup Refinements**
  - Disabled stale Next.js `fetch` cache on `createSupabasePublicClient()` (`cache: 'no-store'`) and replaced `/logo.svg` fallbacks with `/images/banner-2.webp` so `.webp` product imagery loads consistently across refreshes.
  - Aligned `ProductDetail.tsx` (`aspect-[4/3]` hero photo, `grid-cols-4` thumbnail strip, separate Terracotta star rating row below Weight/SKU), added category-specific `Storage & Handling` guidance in `AdditionalDescription.tsx`, and aligned PDP related items under `"Goes Well With"` + `"Browse all produce"`.
  - Unified desktop `Categories` dropdown (`NavigationDesktopMenu.tsx`) and mobile drawer `Categories` tab (`NavigationSidebar.tsx`) with `TopCategoryList.tsx` using shared `src/lib/categoryIcons.ts` Phosphor icons; removed 5 unused local assets and 22 legacy `.svg` objects from Supabase Storage (`categories/*.svg`, `products/*.svg`).
  - Updated `CardProduct.tsx` to exact Stitch height/typography tokens with `(itemQuantityType)` in titles and limited Home `Popular This Week` / `Best Selling Harvest` queries and grids to 4 items without infinite carousel sliding.
  - **Verified:** Live desktop (`1440×900`) and mobile (`390×844`) audits confirmed `.webp` images across 3 consecutive reloads, `Storage & Handling` instructions, `4/4` Home grid cards, and `0px` mobile horizontal overflow.

### Batch 3 — Authenticated Visual Audit & Final Quality Gates

- [x] **3.1 Visual re-audit of authenticated flows (`1440px` & `390px`)**
  - Configured Demo Shopper credentials in `.env.local` (documented empty placeholders in `.env.example`) and updated `ShoppingCartSidebar.tsx` + `RemoveCartItem.tsx` to include Stitch inline `- qty +` steppers, `80×80` `object-cover` thumbnails, unit prices, and line totals.
  - Signed in via the 1-click Demo Shopper card on `/login` (`demo@orago.store`) and audited:
    - Product card inline `- qty +` stepper in `#1B4332` on `/shop` (verified `1 -> 2` increment & header badge sync)
    - Populated `420px` Cart Drawer (`80×80` images, working `- qty +` increment, line totals, `Rp 250.000` free-shipping progress bar, sticky `Subtotal`, and `Proceed to Checkout`)
    - Distraction-Free Checkout (`/shopping-cart/checkout`: Secure Checkout header, 3-step indicator `1 Shipping / 2 Payment / 3 Confirmation` aligned at `0px` bottom delta with `H1`, Shipping Address form, sticky Order Summary with `Qty N × unitPrice` + right-aligned line totals + `Complimentary (Demo)` / `Free` shipping clarity, and `Simulated Instant Checkout` vs. disabled `Midtrans Online Payment` cards)
    - Mobile `390×844` zero horizontal overflow (`375px <= 390px`) across `/shopping-cart/checkout` and clean `/login` -> `/account/dashboard` Demo Shopper redirect.
- [x] **3.2 Run mandatory quality gates**
  - Verified zero `console.log` statements in `src/`
  - Ran Prettier check, `npx tsc --noEmit`, `npm run lint` (0 errors/warnings), `npx tsx --test src/lib/checkout/orderPricing.test.ts` (6/6 passing), and `npm run build` (clean production build, 21/21 pages).
