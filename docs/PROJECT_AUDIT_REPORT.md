# CrownDrive — Project Audit Report

**Audit Date:** 2026-12-09  
**Scope:** Full architectural, design, routing, data-layer, and PRD/wireframe compliance audit prior to Phase 3–7 improvements.

---

## 1. Current Project Architecture

- **Tech Stack:** React 19.1.0, Vite 6.3.5 (`@vitejs/plugin-react`), Tailwind CSS 4.1.7 (`@tailwindcss/vite`), React Router DOM 7.6.0, Lucide React 0.511.0 (JavaScript, no TypeScript).
- **Entry & Routing:**
  - `src/main.jsx` → `src/app/App.jsx` (`BrowserRouter` + `ToastProvider` + `AppRoutes`).
  - `src/app/routes.jsx` separates Customer (`PublicLayout`), Admin (`AdminLayout`), and Driver (`DriverLayout`), plus unified `/login` and `/register` (`LoginPage.jsx`).
- **Service & Data Boundary:**
  - `src/services/rentalDataProvider.js`: Centralized mock data (`vehicles`, `customers`, `drivers`, `bookings`, `payments`, `authSession`) and business logic (`calculateWeeklyQuote`, `datesOverlap`, `getEligibleDrivers`, `login`, `logout`, `createDriver`, etc.).
  - `src/services/rentalService.js`: Thin facade exporting provider functions.
  - `src/services/useRentalSync.js`: Subscription hook triggering React re-renders on `notify()`.

---

## 2. Existing Colour Palette & Design System (`src/styles/index.css`)

| Token | Value | Usage |
|---|---|---|
| `--color-ivory` | `#faf8f4` | Page background |
| `--color-surface` | `#ffffff` | Cards, tables, modals |
| `--color-surface-warm` | `#fcfbf8` | Secondary panels, table headers |
| `--color-navy` | `#132238` | Navbar, Admin/Driver sidebars, primary buttons, headings |
| `--color-navy-light` | `#1e3352` | Primary button hover |
| `--color-gold` | `#c5a059` | Champagne gold accents, primary CTA highlights |
| `--color-gold-dark` | `#a88642` | Accent labels and links |
| `--color-gold-soft` | `#faf4e6` | Subtle demo badges |
| `--color-charcoal` | `#1e293b` | Body text |
| `--color-slate-muted` | `#64748b` | Secondary text, borders |
| `--color-border-warm` | `#e5e0d5` | Card/input/table borders |
| Typography | `Cormorant Garamond` + `Inter` | Display brand headings + UI body |

**Design Audit Findings:**
- Core palette aligns well with `prd.md` and `wireframe.md`.
- **Gaps identified:**
  - `HomePage` hero, `VehicleCard` images, and sections lack scroll-triggered reveals, staggered card entrances, and subtle hover image zoom.
  - `PublicLayout` navbar links lack an animated underline micro-interaction.
  - `VehicleCard` uses inline SVG car illustrations (`createCarSvg`) which look functional but could be elevated with cleaner framing, subtle image zoom on hover, and sharper luxury hierarchy.
  - `AdminCarsPage` lacks vehicle image upload/preview and delete confirmation (`ConfirmDialog`).
  - `DataTable` and `Modal` work cleanly, but loading states / skeletons for simulated async actions are minimal.

---

## 3. Existing Page & Route Inventory

| Panel | Route | Component | Status |
|---|---|---|---|
| Public / Auth | `/login`, `/register` | `src/pages/LoginPage.jsx` | Active (unified 3-role login + password eye toggle) |
| Customer | `/` | `src/pages/customer/HomePage.jsx` | Active |
| Customer | `/cars` | `src/pages/customer/AvailableCarsPage.jsx` | Active |
| Customer | `/cars/:id` | `src/pages/customer/CarDetailsPage.jsx` | Active |
| Customer | `/booking/:carId` | `src/pages/customer/BookingCheckoutPage.jsx` | Active |
| Customer | `/account` | `src/pages/customer/CustomerAccountPage.jsx` | Active |
| Admin | `/admin` | `src/pages/admin/AdminOverviewPage.jsx` | Active (protected by `AdminLayout`) |
| Admin | `/admin/bookings` | `src/pages/admin/AdminBookingsPage.jsx` | Active |
| Admin | `/admin/bookings/:id` | `src/pages/admin/AdminBookingDetailPage.jsx` | Active |
| Admin | `/admin/cars` | `src/pages/admin/AdminCarsPage.jsx` | Active |
| Admin | `/admin/drivers` | `src/pages/admin/AdminDriversPage.jsx` | Active |
| Admin | `/admin/payments` | `src/pages/admin/AdminPaymentsPage.jsx` | Active |
| Driver | `/driver` | `src/pages/driver/DriverOverviewPage.jsx` | Active (protected by `DriverLayout`) |
| Driver | `/driver/licence` | `src/pages/driver/DriverLicencePage.jsx` | Active |
| Driver | `/driver/availability` | `src/pages/driver/DriverAvailabilityPage.jsx` | Active |
| Driver | `/driver/rentals` | `src/pages/driver/DriverRentalsPage.jsx` | Active |
| Driver | `/driver/history` | `src/pages/driver/DriverHistoryPage.jsx` | Active |
| Legacy / Unused | `/admin/login`, `/driver/login` | Redirected to `/login` | `CustomerAuthPage.jsx`, `AdminLoginPage.jsx`, `DriverLoginPage.jsx` are unused leftover files |

---

## 4. Dummy Data & Service Architecture Findings

1. **Centralized Mock Data:** All business arrays (`vehicles`, `customers`, `drivers`, `bookings`, `payments`) reside exclusively in `src/services/rentalDataProvider.js`. No page hardcodes business records.
2. **Cross-Panel Sharing:** `useRentalSync` subscribes to `rentalDataProvider.js` so bookings, licence submissions, verifications, and assignments reflect immediately across panels during a session.
3. **Critical Gap — No `localStorage` Persistence:** All arrays and `authSession` live only in JS memory. Refreshing the browser (`F5`) resets all created bookings, added drivers, edited cars, licence uploads, and logs the user out.
4. **Validation & Conflict Gaps:**
   - `createBooking` does not check whether the selected vehicle is already booked for overlapping dates or validate `returnDate >= pickupDate` in the service layer.
   - `AdminCarsPage` has no Delete vehicle flow (`ConfirmDialog`).
   - `AdminDriversPage` allows creating drivers and verifying licences, but lacks editing driver contact info or toggling driver availability from Admin.
   - `AdminPaymentsPage` displays payments but has no demo status action (e.g., marking a cancelled booking's payment `Refunded (Demo)`).

---

## 5. PRD & Wireframe Compliance + Post-Wireframe Differences

- **Compliant:** All Customer, Admin, and Driver pages from `prd.md` and `wireframe.md` exist; compact layouts without charts or bloat; illustrative weekly pricing rule implemented; company-assigned driver model respected (no licence asked from customer).
- **Post-Wireframe Additions Requested by User (Preserved):**
  - Unified `LoginPage.jsx` at `/login` for Customer, Admin, and Driver (with role tabs, Driver Name+Email+Password login, and password visibility eye icon).
  - Single `Login / Register` button in `PublicLayout.jsx` navbar.
  - `+ Add Driver` creation modal in `AdminDriversPage.jsx`.
  - Session guards in `AdminLayout.jsx` and `DriverLayout.jsx` redirecting unauthenticated users to `/login`.
- **Missing / Incomplete Items vs PRD:**
  - `ConfirmDialog` shared component (listed in `prd.md` §9).
  - `DriverAvailabilityStatus` badge export (listed in Phase 7).
  - `localStorage` persistence across page reloads.
  - Vehicle delete + image upload/preview in `AdminCarsPage.jsx`.
  - Driver edit & Admin-side availability update in `AdminDriversPage.jsx`.
  - Unused leftover auth files (`CustomerAuthPage.jsx`, `AdminLoginPage.jsx`, `DriverLoginPage.jsx`) should be cleaned up or noted.

---

## 6. Exact Files Requiring Modification (Phases 3–7)

- `src/styles/index.css` — Luxury typography polish, nav underline animation, scroll-reveal & stagger keyframes, card/image hover transitions.
- `src/services/rentalDataProvider.js` & `src/services/rentalService.js` — `localStorage` persistence, `deleteVehicle`, `updateDriver`, `updatePaymentStatus`, date-conflict validation on booking creation.
- `src/components/common/ConfirmDialog.jsx` — New shared confirmation modal.
- `src/components/common/StatusBadge.jsx` — Export `DriverAvailabilityStatus`.
- `src/components/common/VehicleCard.jsx` — Subtle image zoom on hover + staggered animation support.
- `src/layouts/PublicLayout.jsx` — Animated nav underline.
- `src/pages/customer/HomePage.jsx`, `AvailableCarsPage.jsx`, `CarDetailsPage.jsx`, `BookingCheckoutPage.jsx`, `CustomerAccountPage.jsx` — Scroll reveals, staggered cards, date conflict feedback, clear form validation.
- `src/pages/admin/AdminCarsPage.jsx`, `AdminDriversPage.jsx`, `AdminBookingDetailPage.jsx`, `AdminPaymentsPage.jsx` — Complete Vehicle CRUD (with image preview & delete confirmation), Driver edit/availability, Booking cancel/status polish, Payment demo status simulation.
- Remove unused `src/pages/customer/CustomerAuthPage.jsx`, `src/pages/admin/AdminLoginPage.jsx`, `src/pages/driver/DriverLoginPage.jsx` (already replaced by `src/pages/LoginPage.jsx`).
