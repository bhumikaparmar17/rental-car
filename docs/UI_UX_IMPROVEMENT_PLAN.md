# CrownDrive — UI/UX Improvement Plan

**Audit Date:** 2026-12-09  
**Goal:** Elevate CrownDrive to a luxury, cohesive, fully functional frontend demo while keeping the interface minimal, clean, and strictly within scope.

---

## 1. Visual & Design System Polish (Phase 3)
- **Typography & Hierarchy:** Refine heading scales (`Cormorant Garamond` for brand/hero display, crisp `Inter` weights for tables, badges, and forms) and consistent muted slate labels.
- **Cards & Tables:**
  - Enhance `VehicleCard` with subtle image zoom on hover (`group-hover:scale-[1.03]`), refined border/shadow elevation, and crisp weekly rate hierarchy.
  - Keep Admin/Driver tables compact (`52–56px` rows) with clean hover states.
- **Navigation & Layouts:**
  - Add animated champagne-gold underline on `PublicLayout` desktop nav links.
  - Add subtle active indicator and hover transitions on `AdminLayout` and `DriverLayout` sidebar items.
- **Modals & Forms:**
  - Add smooth focus transitions on inputs (`focus:ring-2 focus:ring-gold/25 focus:border-navy`).
  - Add `ConfirmDialog` for destructive actions (vehicle deletion).

---

## 2. Luxury Micro-Interactions & Animations (Phase 4)
- **CSS-first & GPU-composited (`transform`, `opacity`):**
  - Hero fade-in + slide-up (`heroFadeUp`).
  - Scroll-triggered section reveals via lightweight `useScrollReveal` (`IntersectionObserver`).
  - Staggered vehicle card entrance (`animationDelay` per card).
  - Subtle vehicle image zoom on card hover + card lift (`-translate-y-0.5`).
  - Smooth button press feedback (`active:scale-[0.98]`).
  - Animated navigation underline.
  - Modal/backdrop smooth fade & scale-in.
  - Respect `prefers-reduced-motion: reduce` globally.

---

## 3. Complete CRUD, Persistence & Validation (Phases 5–6)
1. **`localStorage` Persistence (`rentalDataProvider.js`):**
   - Persist `vehicles`, `customers`, `drivers`, `bookings`, `payments`, and `authSession` under a versioned key (`crowndrive_demo_state_v1`) so all changes survive page refreshes.
2. **Vehicle CRUD (`AdminCarsPage.jsx`):**
   - Add **ImageUpload** preview in Add/Edit Car modal.
   - Add **Delete** action with `ConfirmDialog`.
   - Add status filter (`All` / `Active` / `Inactive`) alongside search.
3. **Booking & Date Validation (`rentalDataProvider.js`, `BookingCheckoutPage.jsx`):**
   - Validate `returnDate >= pickupDate` and check if the selected vehicle already has an overlapping active/confirmed booking.
   - Allow Admin to cancel bookings cleanly from `AdminBookingDetailPage.jsx`.
4. **Driver CRUD & Availability (`AdminDriversPage.jsx`):**
   - Add **Edit Driver** modal (name, phone, email) and Admin-side availability toggle.
5. **Payment Demo Workflow (`AdminPaymentsPage.jsx`):**
   - Allow Admin to mark a demo payment as `Paid (Demo)`, `Pending`, `Failed (Demo)`, or `Refunded (Demo)` (clearly labelled as UI-only demo state).
6. **Cleanup:**
   - Remove unused `CustomerAuthPage.jsx`, `AdminLoginPage.jsx`, `DriverLoginPage.jsx`.
