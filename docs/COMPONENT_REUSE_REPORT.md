# CrownDrive — Component Reuse Report

**Audit Date:** 2026-12-09

---

## 1. Shared Components Inventory (`src/components/common/`)

| Component | Current Usage | Reuse Status | Notes |
|---|---|---|---|
| `StatusBadge` | All panels (`BookingStatus`, `PaymentStatusBadge`, `DriverVerificationStatus`) | **Reused** | Add explicit `DriverAvailabilityStatus` export for full consistency |
| `Button` | All pages & modals | **Reused** | Consistent variants (`primary`, `gold`, `secondary`, `danger`, `ghost`) |
| `FormField` + `inputClassName` | All forms across Customer, Admin, Driver | **Reused** | Add smooth focus ring transition |
| `PageHeader` | Admin & Driver pages | **Reused** | Consistent title + description + primary action row |
| `DataTable` | `CustomerAccountPage`, `AdminOverviewPage`, `AdminBookingsPage`, `AdminCarsPage`, `AdminDriversPage`, `AdminPaymentsPage`, `DriverRentalsPage`, `DriverHistoryPage` | **Reused** | Clean horizontal scroll on narrow screens |
| `Modal` | `AdminBookingDetailPage`, `AdminCarsPage`, `AdminDriversPage` | **Reused** | Smooth backdrop + entry animation |
| `EmptyState` | `AvailableCarsPage`, `CarDetailsPage`, `BookingCheckoutPage`, `AdminBookingDetailPage` | **Reused** | Clean empty/not-found states |
| `VehicleCard` | `HomePage` (grid), `AvailableCarsPage` (horizontal) | **Reused** | Enhance with subtle image zoom on hover |
| `VehicleSummary` | `BookingCheckoutPage`, `CustomerAccountPage`, `AdminBookingDetailPage`, `DriverOverviewPage`, `DriverRentalsPage` | **Reused** | Shared across all 3 panels as required |
| `VehicleSpecs` | `VehicleCard`, `VehicleSummary`, `CarDetailsPage` | **Reused** | Single source of vehicle spec display |
| `BookingCard` | Available in `common/` | **Underused** | Can be used for mobile/compact booking cards where appropriate |
| `DriverProfile` | `CustomerAccountPage`, `AdminBookingDetailPage` | **Reused** | Props control visibility of verification/availability badges |
| `ImageUpload` | `DriverLicencePage` | **Reused** | Will also be reused in `AdminCarsPage` for vehicle image upload/preview |
| `ConfirmDialog` | **Missing** | **To Create** | Needed for destructive actions (e.g., Delete Vehicle in `AdminCarsPage`) |

---

## 2. Duplicated or Leftover Files

- **No UI component duplication across panel folders** (`src/components/customer`, `admin`, `driver` were not needed because shared components + page composition covered everything cleanly).
- **Leftover unused auth pages:**
  - `src/pages/customer/CustomerAuthPage.jsx`
  - `src/pages/admin/AdminLoginPage.jsx`
  - `src/pages/driver/DriverLoginPage.jsx`
  These were superseded by `src/pages/LoginPage.jsx` and can be safely removed to keep the codebase clean.
