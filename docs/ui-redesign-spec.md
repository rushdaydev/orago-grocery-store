# Orago Grocery Store: UI redesign specification and roadmap

> **Status:** Approved brand & spec, ready for Google Stitch  
> **Visual direction:** Option A (Modern Organic Editorial)  
> **UI language:** English, with Kemang, South Jakarta and Midtrans operational context  
> **Tech stack:** Next.js 14 (App Router), Tailwind CSS 3.4, Radix / shadcn UI, Supabase, Midtrans Snap Sandbox + Simulated Checkout  
> **Design workflow:** Google Stitch (visual exploration) → FigCraft (`docs/design/orago-ui.figcraft`) → Phased frontend implementation  

---

## 1. Overview and goals

This specification covers the visual, structural, and component redesign of Orago Grocery Store. It moves the storefront away from a generic template look toward a Modern Organic Editorial layout.

### Current UI issues in the codebase

1. **Oversaturated palette and low contrast (`src/assets/styles/globals.css`, `HeroSlider.tsx`, `Footer.tsx`)**
   - `--primary` uses neon green (`hsl(122 100% 35%)` / `#00B307`) paired with pure black `--secondary` (`#000000`). That high saturation strains the eyes and looks like a stock template.
   - Several text pairs fall below WCAG AA (`4.5:1`), including `text-gray-400` on `bg-green-gray-50` in `HeroSlider.tsx` and `text-gray-500` on `bg-gray-900` in `Footer.tsx`.
2. **Heavy three-tier non-sticky desktop header (`src/components/parts/Navbar/Header.tsx`)**
   - Three separate bars stack on top of each other (location bar, main navigation, and a dark `bg-gray-800` nav bar). Because the header uses `lg:static`, desktop users lose quick access to search and the cart as soon as they scroll.
3. **Brand and operational mismatches (`Header.tsx`, `Footer.tsx`, `LogoCompany.tsx`)**
   - The store lists Kemang, South Jakarta as its location and runs on Midtrans, yet `Header.tsx` shows `+1 (123) 456-7890` and `Footer.tsx` shows dead App Store / Google Play buttons next to Apple Pay and Google Pay badges.
   - `LogoCompany.tsx` wraps the brand name in an `<h1>`, which competes with each page's main heading.
4. **Crowded homepage and slow LCP (`src/components/pages/Home/index.tsx`, `HeroSlider.tsx`)**
   - Ten or more sections run back-to-back with repeated product carousels and dense blocks.
   - Hero slider images use `loading="lazy"` and `width={300}`, which hurts Largest Contentful Paint (LCP) and image sharpness.
5. **Weak product card usability (`src/components/parts/Product/CardProduct.tsx`)**
   - Product photos lack consistent aspect-ratio framing, titles do not wrap cleanly with line clamping, wishlist and quick-view actions stay hidden behind desktop `hover`, and the cart button is a small icon with no inline quantity control.
6. **Limited shop filtering (`src/components/pages/Shop/index.tsx`)**
   - The catalog only shows 4 top dropdowns. There is no desktop filter sidebar or mobile filter drawer for category, price range, organic type, or rating.

---

## 2. Brand identity and refresh proposal

### Positioning and identity

- **Brand lockup:** `Orago` paired with a thin tracked sub-label `ORGANIC GROCER` (`Orago — Organic Grocer`)
- **Logo direction:** Minimalist botanical leaf/sprout monogram inside an `"O"` mark, kept monochrome (`#1B4332` on light surfaces, `#FAF9F6` on the dark footer)
- **Positioning:** A Jakarta farm-to-table organic grocer focused on daily harvests, certified organic produce, and pantry staples.
- **Taglines:**
  - *"Harvested at dawn. Delivered to your table."* (Primary tagline)
  - *"Fresh from farm. Thoughtfully curated."* (Secondary tagline)
- **Tone of voice:** Warm, direct, and restrained. Drop loud discount copy (`"SALE OFF!!!"`) in favor of clear merchandising labels, capped at 1–2 badges per product card:
  - `Certified Organic`
  - `Seasonal`
  - `Farm-Direct`
  - `-15%` (compact terracotta discount pill)

### Sourcing story and micro-copy kit

- **Three sourcing pillars:**
  1. **Farm-direct sourcing:** Direct partnerships with certified organic farms in Lembang (Bandung), Cipanas (Puncak), and Bedugul (Bali).
  2. **24-hour freshness:** Harvested at dawn and dispatched via same-day cold-chain delivery across Jakarta.
  3. **Traceable and pesticide-free:** Grown without synthetic pesticides, with harvest origin and nutrition notes shown on each product page.
- **Storefront copy (English UI):**
  - **Announcement bar:** *"Same-day cold-chain delivery across Jakarta · Complimentary shipping over Rp 250.000"*
  - **Hero headline:** *"Organic harvests, picked at dawn."*
  - **Newsletter hook (footer):** *"Join the Weekly Harvest List — seasonal drops, farm notes, and 10% off your first basket."*
  - **Empty cart state:** *"Your basket is waiting for today's harvest."*
  - **Demo checkout label:** `Simulated Demo Checkout` (*"Instant test approval — no real charge"*)

### Photography and art direction

- **Product cards:** Soft natural studio or overhead lighting inside `#F3F1EC` Warm Linen `aspect-square` frames, with no heavy drop shadows.
- **Hero and banners:** Morning daylight with linen, ceramic, and natural wood textures in earthy tones. Avoid heavy HDR or neon color grading.

### Local operational consistency (English UI)

Keep all visible store details aligned with the Jakarta and Midtrans setup:

- **Flagship / fulfillment hub:** `Jl. Kemang Raya No. 48, South Jakarta 12730`
- **Customer care:** `+62 21 719 4820` · `hello@orago.market` · `@orago.market`
- **Operating hours:** `Daily, 07:00 – 21:00 WIB`
- **Payment badges:** `QRIS`, `Virtual Account`, `GoPay / E-Wallet`, `Visa / Mastercard` (remove placeholder App Store / Google Play buttons and US-focused Apple Pay / Google Pay icons).
- **Currency formatting:** `IDR` (`Rp`) set with `tabular-nums` so prices align vertically.

---

## 3. Design system specification (Option A: Modern Organic Editorial)

### 3.1 Color palette (Hex and HSL tokens)

Target files: `src/assets/styles/globals.css` and `tailwind.config.ts`.

| Token | Hex | HSL (`globals.css`) | Usage & Notes |
| --- | --- | --- | --- |
| `--background` | `#FAF9F6` | `45 29% 97%` | Warm Alabaster page canvas |
| `--foreground` | `#1C1F1D` | `140 5% 12%` | Deep Charcoal primary body & heading text |
| `--card` | `#FFFFFF` | `0 0% 100%` | Card surfaces, modals, drawers |
| `--card-foreground` | `#1C1F1D` | `140 5% 12%` | Primary text inside cards |
| `--muted` | `#F3F1EC` | `43 22% 94%` | Warm Linen for product image frames & subtle sections |
| `--muted-foreground` | `#575B57` | `120 2% 35%` | Secondary text, labels, metadata (WCAG AA > 6.5:1 on white/alabaster) |
| `--primary` | `#1B4332` | `154 43% 18%` | Deep Forest Green primary actions, active pills, key brand accents |
| `--hard-primary` | `#133124` | `154 44% 13%` | Hover/pressed state for primary buttons |
| `--primary-soft` | `#ECF3EE` | `137 26% 94%` | Subtle tinted pills, organic badges, category highlight states |
| `--primary-foreground` | `#FAF9F6` | `45 29% 97%` | Text/icons on `--primary` |
| `--accent` | `#C25934` | `16 58% 48%` | Warm Terracotta for discount badges, seasonal callouts, promo highlights |
| `--accent-foreground` | `#FFFFFF` | `0 0% 100%` | Text on `--accent` |
| `--border` / `--input` | `#E7E5DF` | `45 14% 89%` | Warm Stone 1px dividers, card borders, input strokes |
| `--ring` | `#1B4332` | `154 43% 18%` | Accessible keyboard focus ring |
| `--destructive` | `#B91C1C` | `0 74% 42%` | Validation errors, destructive removals |
| `--success` | `#2D6A4F` | `153 40% 30%` | Stock availability, paid/delivered badges |
| `--warning` | `#B45309` | `32 90% 37%` | Low stock / pending payment notices |

**Footer dark surface tokens:**

- Footer background: `#161A17` (Warm Charcoal)
- Footer primary text: `#FAF9F6`
- Footer link and secondary text: `#D6D3CD` (high contrast on `#161A17`)
- Footer divider: `#2B302C`

### 3.2 Typography

Load fonts through `next/font/google` in `src/assets/fonts/` and connect the CSS variables in `src/app/layout.tsx` and `tailwind.config.ts`:

- **Display / editorial serif (`--font-fraunces`):** `Fraunces` (weights `500`, `600`, `700`, optical size enabled) for hero `<h1>`, section headings (`<h2>`), campaign titles, and auth or checkout split-panel headers.
- **UI / body / numerical (`--font-jakarta`):** `Plus Jakarta Sans` (weights `400`, `500`, `600`, `700`) for navigation, product titles, descriptions, buttons, form controls, badges, and all `IDR` prices (`font-variant-numeric: tabular-nums`).

**Type scale and semantic rules:**

- **Hero `<h1>`:** `clamp(2.25rem, 4vw, 3.75rem)` (`36px–60px`), `line-height: 1.08`, `letter-spacing: -0.02em`
- **Section `<h2>`:** `clamp(1.625rem, 2.5vw, 2.25rem)` (`26px–36px`), `line-height: 1.15`
- **Card product title:** `0.9375rem` (`15px`), `font-weight: 600`, `line-height: 1.35`, `line-clamp-2`
- **Body base:** `1rem` (`16px`), `line-height: 1.55`
- **Caption / meta:** `0.8125rem` (`13px`), minimum `0.75rem` (`12px`) for micro-badges
- **Semantic rule:** Use one `<h1>` per page. Never use `<h1>` inside `LogoCompany`, `Footer`, or repeated carousel slides, and never use `<h2>` for product prices.

### 3.3 Layout, radius, elevation, and iconography

- **Container and rhythm:** Max container width `1360px` (`px-4 sm:px-6 lg:px-8`), with `64px` vertical section spacing on mobile and `88px–96px` on desktop.
- **Border-first surfaces:** Cards use `1px solid #E7E5DF` with subtle hover elevation (`0 8px 24px -12px rgba(28, 31, 29, 0.10)`) instead of heavy shadows.
- **Radius tokens:**
  - `rounded-xl` (`12px`): Product cards, image containers, banners, auth and checkout panels
  - `rounded-lg` (`8px`): Inputs, select triggers, standard utility buttons
  - `rounded-full` (`9999px`): Primary CTAs, discount and organic badges, category pills, quick-add buttons
- **Iconography:** Use thin-stroke Phosphor icons (`react-icons/pi`) at `w-5 h-5` (`20px`) inside interactive controls and `w-4 h-4` (`16px`) inline with labels. Never use emojis as UI icons.
- **Touch and motion accessibility:** Keep mobile interactive hit targets at least `44×44px`, use visible `2px` focus rings (`focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2`), and respect `@media (prefers-reduced-motion: reduce)`.

### 3.4 `ui-ux-pro-max` compliance and pre-delivery checklist

This spec follows `ui-ux-pro-max` Priority 1–9 UX, accessibility, and Next.js guidelines:

- **Accessibility (Priority 1 — CRITICAL):** All text/surface pairs meet `>= 4.5:1` WCAG AA contrast; icon-only buttons carry an `aria-label`; keyboard focus rings stay visible (`focus-visible:ring-2`); each route has one semantic `<h1>`.
- **Touch and interaction (Priority 2 — CRITICAL):** Mobile touch targets are at least `44×44px` with `8px` (`gap-2`) minimum spacing between neighboring actions; clickable elements use `cursor-pointer`; transitions stay within `150–300ms`; key actions (wishlist, `+ Add`) work without hover on touch screens; drawers and sheets set `overscroll-behavior: contain`.
- **Layout, reflow, and responsiveness (Priority 5 & 9 — HIGH):** Filter and tag chip groups use `flex-wrap` so chips never clip or overflow; mobile bottom navigation stays at `<= 5` items; layouts have zero horizontal scroll at `375px`, `768px`, `1024px`, and `1440px`.
- **Next.js performance (Priority 3 — HIGH):** Fonts load through `next/font/google` in `src/app/layout.tsx` (zero FOUT/CLS); `next/image` specifies explicit dimensions (`width`/`height` or `fill`) and `priority` on the hero LCP image (`CLS < 0.1`); `@media (prefers-reduced-motion: reduce)` turns off non-essential motion.
- **Editorial calibration note:** `ui-ux-pro-max`'s generic grocery preset defaults to Emerald (`#059669`) + `Rubik / Nunito Sans` (which became Option B). Option A adapts the *Serif + Sans* editorial pairing (`Fraunces` + `Plus Jakarta Sans`) and Deep Forest (`#1B4332`) + Warm Alabaster (`#FAF9F6`) + Terracotta (`#C25934`) while keeping all Priority 1–9 UX and accessibility rules intact.

---

## 4. Five-phase implementation roadmap

### Phase 1: Design system foundation and UI primitives

**Objective:** Replace template colors, typography, and base shadcn/Radix components with Option A tokens without touching business logic.

- **Target files:**
  - `src/assets/styles/globals.css`
  - `tailwind.config.ts`
  - `src/assets/fonts/fraunces.ts` (new), `src/assets/fonts/plusJakartaSans.ts` (new), `src/app/layout.tsx`
  - `src/components/ui/button.tsx`, `card.tsx`, `badge.tsx`, `input.tsx`, `dialog.tsx`, `sheet.tsx`, `tabs.tsx`, `table.tsx`
- **Changes:**
  - Update CSS custom properties (`--background`, `--primary`, `--accent`, `--muted`, `--border`, `--ring`) and extend Tailwind config with `primary-soft`, `surface-subtle`, `fontFamily.serif`, and `fontFamily.sans`.
  - Load `Fraunces` and `Plus Jakarta Sans` in `src/app/layout.tsx` and retire `poppins.ts` once unused.
  - Standardize `Button` variants (`default` in `#1B4332`, `accent` in `#C25934`, `outline` with warm stone border, `ghost`, `soft` in `#ECF3EE`) and `Badge` variants (`organic`, `terracotta`, `neutral`, `status`).
- **Acceptance criteria:**
  - No `#00B307` neon green or pure black `#000000` primary tokens remain in `globals.css` or `tailwind.config.ts`.
  - All foreground/background token pairs pass `>= 4.5:1` contrast.
  - `Fraunces` and `Plus Jakarta Sans` render in Chrome and Safari with zero layout shift.

### Phase 2: Global shell (header, search, navigation, and footer)

**Objective:** Make navigation sticky and accessible on scroll, surface search prominently, and fix footer contrast and store metadata.

- **Target files:**
  - `src/components/parts/Navbar/Header.tsx`
  - `src/components/parts/Navbar/MainNavigation.tsx`
  - `src/components/parts/Navbar/NavigationDesktopMenu.tsx`
  - `src/components/parts/Navbar/NavigationMobileMenu.tsx`
  - `src/components/parts/Navbar/Bottombar.tsx`
  - `src/components/parts/LiveSearch/Searchbar.tsx`, `SearchResult.tsx`, `ProductItem.tsx`
  - `src/components/parts/LogoCompany.tsx`
  - `src/components/parts/Footer/BeforeFooter.tsx`, `Footer.tsx`
- **Changes:**
  - Collapse the three-tier header into two bands:
    1. Slim top utility bar (`#1B4332`, `#FAF9F6` text, `36px` height): *"Same-day cold-chain delivery across Jakarta · Complimentary shipping over Rp 250.000"* plus Jakarta address and Login/Register links.
    2. Sticky main bar (`sticky top-0 z-50 backdrop-blur-md bg-[#FAF9F6]/90 border-b border-[#E7E5DF]`): Orago wordmark (`<span>`, not `<h1>`), compact Category/Shop links, centered Live Search input with product preview dropdown, Wishlist counter, Account menu trigger, and Cart drawer button with live item count.
  - Adjust mobile `Bottombar` for `375px` screens with `44×44px` tap targets and safe-area bottom padding.
  - Rebuild `Footer.tsx` with `#161A17` background, `#D6D3CD` links, an embedded Newsletter form (consolidating or replacing `BeforeFooter`), Kemang address/phone/email, and Midtrans payment badges (`QRIS`, `BCA / Mandiri VA`, `GoPay`, `Visa / Mastercard`).
- **Acceptance criteria:**
  - Header stays sticky on both mobile and desktop scroll without overlapping page content.
  - Live Search dropdown shows product thumbnails, category labels, and `tabular-nums` IDR prices.
  - No US phone numbers, placeholder app store buttons, or non-Midtrans wallet icons remain.

### Phase 3: Core shopping experience (card, shop, PDP, cart, and wishlist)

**Objective:** Improve catalog scanning, filter usability, and add-to-cart feedback on both desktop and mobile.

- **Target files:**
  - `src/components/parts/Product/CardProduct.tsx`, `CardMiniProduct.tsx`, `ProductList.tsx`
  - `src/components/parts/Product/ProductDetail.tsx`
  - `src/components/parts/Product/AdditionalProductDetail/AdditionalProductDetail.tsx`, `AdditionalDescription.tsx`, `AdditionalInformation.tsx`, `CustomerFeedback.tsx`
  - `src/components/pages/Shop/index.tsx`
  - `src/components/parts/Filter/ActiveFilter.tsx`, `LimitSizeProduct.tsx`, `SortPeriod.tsx`, `SortRating.tsx`, plus new sidebar/drawer filter components
  - `src/components/parts/ShoppingCart/ShoppingCartSidebar.tsx`, `ShoppingCartComponent.tsx`, `RemoveCartItem.tsx`
  - `src/components/pages/Wishlist/index.tsx`
- **Changes:**
  - **Product card (`CardProduct.tsx`):**
    - Wrap images in an `aspect-square bg-[#F3F1EC] rounded-xl p-4` frame with a gentle `scale-105` hover zoom.
    - Place a terracotta badge (`-15%` or `Organic`) at top-left and a persistent wishlist heart button at top-right (`opacity-100` on touch/mobile, `44×44px` effective hit target).
    - Keep the quick-view eye button visible on desktop hover without covering the wishlist button.
    - Show category label (`12px` uppercase muted), `line-clamp-2` product title, compact rating, `tabular-nums` selling price + struck-through MRP, and an explicit `+ Add` pill button that turns into a `- qty +` stepper when the item is in the cart.
  - **Shop catalog (`Shop/index.tsx`):**
    - Use a two-column desktop layout: a sticky `260px` Filter Sidebar (Categories, Price Range, Organic/Non-Organic toggle, Minimum Rating) next to a 3–4 column product grid.
    - On mobile, move filters into a Radix `Sheet` drawer and render wrapped active filter chips with a one-click reset.
  - **Product detail page (`ProductDetail.tsx`):**
    - Use a 12-column layout: 7-column image gallery with thumbnail strip on `#F3F1EC` and 5-column sticky purchase panel (organic badge, `<h1>` title, SKU/unit weight, rating anchor, price and savings, quantity stepper, Add to Cart + Wishlist buttons, and a delivery summary box).
    - Organize `AdditionalProductDetail` into `Description`, `Farm & Nutrition Info`, and `Customer Reviews` tabs.
  - **Cart drawer (`ShoppingCartSidebar.tsx`):**
    - Show item count, a free-shipping progress bar (`Rp 250.000` threshold), cart rows with inline quantity steppers, and a sticky bottom subtotal with `Proceed to Checkout`.
- **Acceptance criteria:**
  - Product cards keep uniform heights across grids regardless of title length (`line-clamp-2`) or image aspect ratios.
  - Wishlist and add-to-cart controls work via direct tap on `375px` touch screens without relying on hover.
  - Shop filters stay in sync with URL search params without layout shift.

### Phase 4: Homepage editorial redesign

**Objective:** Cut homepage clutter, speed up initial paint, and give sections clearer visual spacing.

- **Target files:**
  - `src/components/pages/Home/index.tsx`
  - `src/components/parts/HeroSlider.tsx` (refactored into Editorial Split/Bento Hero)
  - `src/components/parts/Category/TopCategoryList.tsx`
  - `src/components/parts/Feature/Feature.tsx`
  - `src/components/parts/Banner.tsx`
  - `src/components/parts/Testimonial/Testimonial.tsx`
  - Evaluate retiring or merging `Branding.tsx`, `CompanyFeature.tsx`, `CtaPromo.tsx`, `HighlightProduct.tsx`, and `PartnershipCompany.tsx`
- **Changes:**
  - Trim the page from 10+ sections down to 7:
    1. **Editorial Bento / Split Hero:** `Fraunces` `<h1>` (*"Organic harvests, picked at dawn."*), short value prop, one primary CTA (`Shop Seasonal Harvest`), and curated bento highlight cards. Set `priority` and explicit sizing on the hero `Image` for fast LCP.
    2. **Shop by Category:** Category tiles on `#F3F1EC` frames with item counts and subtle border hover states.
    3. **Popular This Week (4-column grid):** Top-rated products built with the updated `CardProduct`.
    4. **Farm-to-Table Story:** Three concise pillars (`Certified Organic Farms`, `Harvested Within 24 Hours`, `Cold-Chain Jakarta Delivery`) replacing the overlapping `Feature`, `CompanyFeature`, and `Branding` sections.
    5. **Dual Editorial Banners:** Side-by-side seasonal campaign cards with dark scrims (`rgba(22, 26, 23, 0.55)`) for readable white text.
    6. **Best Sellers & Seasonal Deals:** A tabbed or balanced 4-column showcase replacing the tight 4-column `HighlightProduct` + `CtaPromo` block.
    7. **Customer Stories:** Quote cards on `#F3F1EC` with verified buyer details.
- **Acceptance criteria:**
  - The homepage renders one `<h1>`, loads the hero image with `priority`, and spaces all 7 sections with at least `64px` of vertical breathing room.
  - Text over hero and banner photos passes contrast checks.

### Phase 5: Checkout, auth, account portal, and final QA gates

**Objective:** Bring auth, checkout, and account screens into the same visual system and verify everything against quality gates.

- **Target files:**
  - `src/components/pages/Auth/*` and `src/components/parts/Form/*`
  - `src/components/pages/Checkout/index.tsx`, `Complete/index.tsx`, `Success/index.tsx`, `src/components/parts/Checkout/CheckoutComponent.tsx`
  - `src/components/pages/Dashboard/index.tsx`, `OrderHistory/*`, `Settings/index.tsx`, `src/components/parts/Account/*`
- **Changes:**
  - **Auth pages (`/login`, `/register`, `/forgot-password`, `/reset-password`):** Split-screen layout (organic photography and quote panel on the left on desktop, form card on the right), Google OAuth button, and optional one-click Demo Shopper card (matching `docs/roadmap.md`).
  - **Checkout (`/shopping-cart/checkout`):** Minimal distraction-free header, horizontal stepper (`Shipping` → `Payment` → `Confirmation`), two-column form plus sticky Order Summary, and radio cards to pick between Midtrans Sandbox (QRIS / VA / E-Wallet / Card) and `Simulated Demo Checkout` (badged `Demo Mode — No real charge`).
  - **Account portal (`/account/*`):** Left sidebar navigation, Dashboard summary cards, clear status pills in Order History (`ORDER_RECEIVED`, `PROCESSING`, `ON_DELIVERY`, `DELIVERED`, `PAID`, `UNPAID`), and responsive mobile order tables.
- **Final verification gates:**
  - Check responsive layout at `375px`, `768px`, `1024px`, and `1440px` for zero horizontal overflow.
  - Verify keyboard navigation, visible focus states, and `prefers-reduced-motion`.
  - Remove debug `console.log` calls, then run Prettier, `npm run lint`, `npx tsc --noEmit`, unit tests, and `npm run build`.

---

## 5. Google Stitch prompts

Copy these prompts into Google Stitch to generate visual options before translating the chosen layout into FigCraft.

### Prompt 1 — Homepage (Desktop `1440px`)

```text
Design a desktop e-commerce homepage (1440px width) for "Orago", a modern organic grocery store in Jakarta, using a Modern Organic Editorial visual direction.
Color palette: Warm Alabaster background (#FAF9F6), Pure White cards (#FFFFFF), Warm Linen image frames (#F3F1EC), Deep Forest Green primary (#1B4332), Warm Terracotta accent (#C25934), Deep Charcoal text (#1C1F1D), Muted Stone borders (#E7E5DF), Muted Slate secondary text (#575B57).
Typography: Fraunces serif for editorial headings and display titles, Plus Jakarta Sans for UI, navigation, product names, and tabular IDR prices (e.g., Rp 28.000, Rp 45.000).
Layout top-to-bottom:
1. Slim top announcement bar in Deep Forest Green (#1B4332) with white text: "Same-day cold-chain delivery across Jakarta · Complimentary shipping over Rp 250.000" and Login / Register links on the right.
2. Sticky main header on #FAF9F6 with subtle bottom border: monochrome Orago leaf-in-O logo + "ORAGO / ORGANIC GROCER" lockup on left, clean nav links (Shop, Organic Produce, Pantry, Our Farms), wide pill search bar in center ("Search organic vegetables, fruits, pantry..."), wishlist icon, user icon, and cart pill button with item badge on right.
3. Editorial Split Hero section: Left side has uppercase terracotta eyebrow "SEASONAL HARVEST", large Fraunces H1 "Organic harvests, picked at dawn.", concise subtitle ("Direct from certified organic farms in Lembang, Cipanas & Bedugul."), and rounded-full Deep Forest Green CTA button "Shop Seasonal Harvest". Right side features a natural morning-daylight bento photo composition of fresh organic vegetables and artisanal grocery basket with a floating "100% Certified Organic · Kemang, South Jakarta" badge.
4. "Shop by Category" section: 6 rounded-xl Warm Linen (#F3F1EC) category tiles (Fresh Vegetables, Tropical Fruits, Artisan Bakery, Dairy & Eggs, Organic Pantry, Herbal Tea) with minimal line icons or clean produce cutouts.
5. "Popular This Week" 4-column product grid: Each white card has 1px #E7E5DF border, rounded-xl square #F3F1EC photo box, top-left terracotta "-15%" badge, top-right circular wishlist heart button, category caption, 2-line product title, star rating, IDR selling price + struck-through MRP, and a rounded-full "+ Add" button.
6. 3-column Farm-to-Table Editorial Story band ("Farm-Direct: Lembang & Cipanas", "Harvested Within 24 Hours", "Cold-Chain Jakarta Delivery").
7. Dual editorial promo banners side-by-side with dark readable scrims and white Fraunces headings.
8. Minimal dark Warm Charcoal (#161A17) footer with high-contrast #D6D3CD links, Kemang South Jakarta address, +62 21 719 4820 contact, "Join the Weekly Harvest List" newsletter input, and Midtrans payment badges (QRIS, Virtual Account, GoPay, Visa/Mastercard).
Keep generous whitespace, crisp alignment, no neon green, no clutter.
```

### Prompt 2 — Shop / Catalog Page with Filter Sidebar (Desktop `1440px`)

```text
Design a desktop grocery catalog page (1440px width) for "Orago" in a Modern Organic Editorial style.
Colors: #FAF9F6 background, #FFFFFF cards, #F3F1EC product photo containers, #1B4332 Deep Forest Green primary, #C25934 Terracotta accent, #1C1F1D text, #E7E5DF 1px borders.
Typography: Fraunces for page heading, Plus Jakarta Sans for filters, cards, and IDR prices.
Structure:
- Top sticky header matching Orago storefront.
- Clean breadcrumb ("Home / Shop / Fresh Vegetables") and Fraunces H1 "Fresh Organic Produce" with item count ("Showing 24 curated items") and active filter chips ("Organic Only ×", "Under Rp 100.000 ×", "Clear all").
- Two-column layout:
  - Left sticky Filter Sidebar (260px width, white card with #E7E5DF border, rounded-xl): Category checklist with item counts, Price Range slider + min/max IDR inputs, Product Type pills (All, Certified Organic, Farm-Direct), Minimum Rating filter (4★ & up, 3★ & up), and "Apply Filters" button.
  - Right Product Area: Top utility bar with Sort dropdown ("Most Popular", "Newest", "Price: Low to High") and results per page selector, followed by a 3-column grid of uniform product cards. One card shows an active inline quantity stepper (- 2 +) in Deep Forest Green (#1B4332) instead of "+ Add".
- Clean numbered pagination bar at the bottom with Deep Forest Green active state.
```

### Prompt 3 — Product Detail Page (Desktop `1440px`)

```text
Design a desktop Product Detail Page (1440px width) for "Orago" organic grocery store in Modern Organic Editorial style.
Colors: #FAF9F6 background, #F3F1EC image gallery canvas, #FFFFFF cards, #1B4332 Deep Forest Green primary, #C25934 Terracotta badge, #1C1F1D text, #E7E5DF borders.
Typography: Fraunces serif for product title, Plus Jakarta Sans for specs, prices, and reviews.
Structure:
- Breadcrumb: Home / Fresh Vegetables / Organic Baby Spinach (250g).
- 12-column split layout:
  - Left 7 columns: Large rounded-xl Warm Linen (#F3F1EC) main product image frame with subtle discount badge ("-20%"), paired with a 4-item horizontal thumbnail strip below.
  - Right 5 columns (sticky buy box): Soft green pill badge "CERTIFIED ORGANIC · IN STOCK", large Fraunces H1 "Organic Baby Spinach", weight/SKU subtitle ("250g Pack · SKU ORG-104"), 4.9 star rating link ("(42 verified reviews)"), bold tabular IDR price ("Rp 24.000" with struck-through "Rp 30.000"), concise 2-sentence farm origin description, quantity stepper (- 1 +) paired with wide rounded-full Deep Forest Green "Add to Cart" CTA and circular Wishlist button, plus a minimal #F3F1EC delivery assurance card ("Harvested daily in Lembang · Same-day Kemang & South Jakarta courier").
- Below fold: Clean underlined Tabs ("Description", "Nutrition & Origin", "Customer Reviews (42)") inside a clean white container, followed by a 4-column "Goes Well With" related products row.
```

### Prompt 4 — Shopping Cart Drawer & Dual-Mode Checkout (Desktop `1440px`)

```text
Design two clean, conversion-focused views for "Orago" organic grocery store in Modern Organic Editorial style (#FAF9F6 background, #FFFFFF cards, #F3F1EC surface frames, #1B4332 primary, #C25934 accent, Fraunces headings + Plus Jakarta Sans UI):
Left half of artboard — Slide-over Shopping Cart Drawer (420px wide):
- Header "Your Basket (3 items)" with close button.
- Free shipping progress bar in #ECF3EE with #1B4332 fill: "Add Rp 42.000 more for free South Jakarta delivery".
- Item list with square #F3F1EC thumbnail, product name, unit price, compact (- qty +) stepper, and remove button.
- Sticky bottom panel: Subtotal ("Rp 208.000"), "Proceed to Checkout" full-width rounded-full #1B4332 button, and "View Full Cart" text link.
Right half of artboard — Distraction-Free Checkout Page (desktop layout):
- Minimal header with Orago logo and "Secure Checkout" lock label.
- Clean 3-step indicator ("1. Shipping" -> "2. Payment" -> "3. Confirmation").
- 2-column grid:
  - Left: Shipping Address form (Full Name, Phone, Street Address in Jakarta, City, Postal Code, Delivery Notes) + Payment Method selector with two crisp radio cards:
    1. "Midtrans Online Payment" (QRIS, Virtual Account, GoPay, Credit Card badges)
    2. "Simulated Demo Checkout" with warm badge "Demo Mode — Instant approval, no real charge".
  - Right: Sticky Order Summary card listing items, delivery fee ("Rp 15.000"), total ("Rp 223.000"), and primary #1B4332 "Complete Order" CTA.
```

### Prompt 5 — Mobile Storefront & Product Grid (`390px`)

```text
Design a mobile e-commerce storefront (390x844px) for "Orago" organic grocery store in Modern Organic Editorial style.
Colors: #FAF9F6 Warm Alabaster background, #FFFFFF cards, #F3F1EC Warm Linen image frames, #1B4332 Deep Forest Green primary, #C25934 Terracotta accent, #1C1F1D text, #E7E5DF borders.
Typography: Fraunces serif display headlines, Plus Jakarta Sans UI & tabular IDR pricing.
Structure:
- Compact sticky mobile top bar: Hamburger menu, centered Orago logo, search icon, and cart icon with terracotta count badge.
- Full-width rounded search bar directly below header ("Search organic produce...").
- Compact editorial hero card with #F3F1EC soft backdrop, Fraunces headline "Fresh organic harvests, delivered today.", rounded-full #1B4332 "Shop Now" button, and crisp produce photography.
- Horizontal scrollable category chips ("All", "Vegetables", "Fruits", "Pantry", "Bakery") with #1B4332 active pill.
- 2-column mobile product grid: compact cards with square #F3F1EC image box, always-visible 44px touch-friendly wishlist heart button, "-15%" terracotta pill, 2-line product title, IDR price, and full-width "+ Add" button inside card footer.
- Sticky translucent bottom navigation bar with 4 clean Phosphor-style icons (Home, Shop, Wishlist, Account) with generous touch targets and zero clutter.
```

---

## 6. FigCraft design handoff workflow

Before writing Phase 1 code, use FigCraft alongside Google Stitch to lock down components and layout spacing:

1. **Explore in Google Stitch:** Run Prompts 1–5 in Google Stitch, pick the strongest layouts, and note any visual tweaks (hero photo framing, card spacing, or banner proportions).
2. **Build design system and frames in FigCraft:** Once the Stitch direction is chosen (or earlier if you want a wireframe/hi-fi baseline in FigCraft first), create a FigCraft document under `C:\Users\Rusdi\Documents\Projects\orago\orago-grocery-store\docs\design\` with three pages:
   - **Page 1 — Design tokens and typography:** Color variables (`#FAF9F6`, `#1B4332`, `#C25934`, `#F3F1EC`, `#1C1F1D`, `#E7E5DF`), `Fraunces` and `Plus Jakarta Sans` type styles, plus the spacing and radius scale.
   - **Page 2 — Reusable components:** `Button` (variants and states), `Badge` (`Organic`, `Discount`, `OrderStatus`), `ProductCard` (`Default`, `InCartStepper`), `Header` (desktop and mobile), `Footer`, and `FilterSidebar`.
   - **Page 3 — Key screens:** Desktop (`1440px`) Homepage, Shop Catalog, Product Detail, Cart Drawer + Checkout, and Mobile (`390px`) Storefront.
3. **Audit and sign off in FigCraft:** Run `design.audit` and export PNG screenshots via `screenshot` before starting Phase 1 implementation in `src/`.
