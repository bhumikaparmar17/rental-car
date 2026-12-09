# Product Requirements Document (PRD)
## Weekly Car Rental Management Software — UI Only

**Document status:** Initial UI scope  
**Product type:** Car rental booking and operations software  
**Primary business model:** Weekly car rentals  
**Implementation stage:** Frontend UI only; all data and actions are mocked  
**Frontend stack:** React + Vite + Tailwind CSS + React Router

---

## 1. Product Overview

Build a clean, modern-classic and royal-looking car rental platform for a company specializing in weekly rentals. The software has three role-based areas:

1. **Customer Website / Customer Account** — customers browse cars, make a weekly rental booking, pay, and view their bookings.
2. **Admin Dashboard** — staff manage cars, bookings, payments, driver verification, and driver assignments.
3. **Driver Dashboard** — drivers submit their driving licence, manage availability, and view assigned rentals.

All three areas will eventually connect to one backend. For the current phase, use local mock data and simulated UI interactions only.

## 2. Goals

- Present the complete agreed rental workflow without adding unrelated modules.
- Make weekly rental pricing and duration easy to understand.
- Let customers submit a booking and see its status.
- Let admins review bookings, check driver verification status, and assign eligible drivers.
- Let drivers submit licence details and see availability and assigned rentals.
- Keep the UI compact, responsive, consistent, and easy to connect to a future backend.
- Keep all dummy data in one isolated provider file so UI components do not contain hardcoded records.

## 3. Out of Scope

Do not build or display these unless the client explicitly requests them:

- Super-admin or staff-specific dashboards
- Multi-branch management
- GPS/live vehicle tracking
- Fleet maintenance, fuel, or damage management
- CRM, marketing campaigns, loyalty, referrals, or chatbot
- Advanced analytics and business intelligence
- Driver navigation or route optimisation
- Real payment gateway integration
- Real OCR, identity verification, or background-check provider integration
- Email/SMS/WhatsApp delivery
- Backend, database, or authentication implementation

This phase must not imply that a real payment, licence verification, or background check has occurred. Use clearly labelled demo states.

## 4. Roles and Access

### 4.1 Customer

Can:
- Browse available vehicles.
- View vehicle details and weekly price.
- Select pickup and return dates and locations.
- Enter booking/contact details.
- View a booking price summary.
- Simulate a payment result in the UI.
- View their bookings and payment status.
- View booking and driver-assignment status when available.

Cannot:
- Manage vehicles or other customers.
- Approve their own licence or background check.
- Assign drivers.

### 4.2 Admin

Can:
- View a compact operational overview.
- View and update booking status.
- Add, edit, deactivate, and view cars.
- View customer and booking details.
- Review driver licence submissions and mock verification status.
- Approve, reject, or request a new licence submission in the demo UI.
- View eligible drivers and assign one to a booking.
- View payment records and statuses.

Cannot:
- Change payment gateway state as if a real transaction occurred.
- Treat a manually reviewed licence image as a real third-party background check.

### 4.3 Driver

Can:
- Sign in to the driver area.
- View and edit basic profile information.
- Upload front and back images of a driving licence (UI preview only).
- Enter licence number and expiry date.
- View verification status.
- Set availability to Available or Unavailable.
- View assigned rental, vehicle, booking dates, and pickup details.
- View a short rental history.

Cannot:
- View other drivers' private information.
- Assign themselves to a booking.
- Approve their own licence.

## 5. Information Architecture and Pages

### 5.1 Public Customer Website

1. **Home**
   - Compact header and navigation.
   - Hero with concise weekly-rental message.
   - Search form: pickup location, pickup date, return date.
   - A small selection of featured vehicles.
   - Compact footer.

2. **Available Cars**
   - Search summary.
   - Simple filter controls only where useful: vehicle type and price range.
   - Vehicle cards with image, name, seats, transmission, weekly price, and View Details.
   - Empty state if no vehicles match.

3. **Car Details**
   - Vehicle image gallery (simple static gallery for UI phase).
   - Vehicle name and key specifications.
   - Weekly price and rental-date summary.
   - Continue to Booking action.

4. **Booking / Checkout**
   - Selected vehicle and rental dates.
   - Customer contact details.
   - Pickup and return locations.
   - Weekly price calculation and clear total.
   - Payment method presentation and simulated payment action.
   - Confirmation screen/state.

5. **Customer Login / Register**
   - Minimal sign-in and registration forms.
   - Demo-only authentication; no real identity/authentication.

6. **Customer Account**
   - My Bookings list and booking detail.
   - Payment status.
   - Assigned driver details only after admin assignment.
   - Profile details.
   - Do not add a separate customer analytics dashboard.

### 5.2 Admin Dashboard

1. **Admin Login**
2. **Overview**
   - Only essential summary values: total active cars, upcoming/active bookings, bookings awaiting action, and drivers available/verified.
   - Recent bookings table.
   - No large decorative charts or analytics.
3. **Bookings**
   - Booking list with search and small status filters.
   - Booking detail drawer/page with customer, car, dates, weekly amount, payment status, driver, and status actions.
4. **Cars**
   - Car list.
   - Add/edit car form.
   - Fields: name/model, image, registration/reference, seats, transmission, weekly rate, and active/inactive availability.
5. **Drivers**
   - Driver list with verification and availability statuses.
   - Driver detail with contact information, licence details, submitted images, expiry, and assigned rental.
6. **Driver Verification**
   - Review submitted licence front/back images.
   - Demo actions: Mark Verified, Reject, Request Resubmission.
   - Show a clear note that external verification/background-check integration is not active in the UI-only phase.
7. **Driver Assignment**
   - Accessible from booking details.
   - Show only drivers marked verified and available for the entire booking date range.
   - Prevent assigning a driver who has overlapping assignments.
   - Confirm assignment and show it on the driver and customer views.
8. **Payments**
   - Compact transaction list: booking ID, customer, amount, method, date, status.
   - Demo payment statuses: Pending, Paid (Demo), Failed (Demo), Refunded (Demo).
   - No real charge/refund action.

### 5.3 Driver Dashboard

1. **Driver Login**
2. **Overview**
   - Verification status.
   - Current availability.
   - Next assigned rental (if any).
3. **My Licence**
   - Front/back upload controls with image preview.
   - Licence number and expiry date.
   - Submission status.
4. **Availability**
   - Available / Unavailable toggle.
   - Explain that a driver with an overlapping assignment cannot become available for that period.
5. **Assigned Rentals**
   - Current and upcoming assigned rentals.
   - Vehicle, booking dates, pickup/return location, and customer-facing booking reference.
6. **Rental History**
   - Compact list of completed assignments.

## 6. Core Workflows

### 6.1 Customer Booking

1. Customer searches using pickup/return dates and location.
2. UI displays cars available for the selected date range.
3. Customer selects a car and continues to checkout.
4. Customer enters contact and pickup details.
5. UI calculates rental duration and price.
6. Customer selects the demo payment option and submits.
7. UI creates a mock booking and displays a confirmation/reference.
8. Booking appears in Admin > Bookings and Customer > My Bookings.

**Weekly pricing rule for the UI:** Show the weekly rate prominently. For the initial mock calculation, calculate the number of rental weeks as `ceil(rentalDays / 7)` and multiply by the weekly rate. Label this as an illustrative pricing rule until the client confirms partial-week pricing, minimum rental length, taxes, deposits, and fees.

### 6.2 Driver Licence Submission

1. Driver opens My Licence.
2. Driver uploads front and back images.
3. Driver enters licence number and expiry date if not extracted.
4. Driver submits the form.
5. Status becomes Pending Review.
6. Admin reviews the mock submission and selects Verified, Rejected, or Resubmission Required.
7. Updated status appears in the driver's dashboard.

### 6.3 Driver Assignment

1. Admin opens a booking.
2. Admin selects Assign Driver.
3. UI lists drivers who are Verified, marked Available, and have no overlapping assignment during the booking period.
4. Admin selects a driver and confirms.
5. Booking displays the assigned driver.
6. Driver sees the assignment in Assigned Rentals.
7. Customer sees the assigned driver details only when the assignment is confirmed and client policy allows it.

### 6.4 Rental Completion

1. Admin changes the booking/rental status to Completed.
2. The completed rental appears in the driver's history.
3. Driver becomes eligible for future date ranges, subject to availability and other assignments.

### 6.5 Payment UI

1. Customer sees a clear price breakdown.
2. Customer selects a demo payment option.
3. UI simulates success or failure; no payment is actually collected.
4. Admin and customer see the same mock payment status.
5. Real gateway integration and server-side payment verification are future backend tasks.

## 7. Status Definitions

### Booking
- Draft (optional internal UI state)
- Pending
- Confirmed
- Active / Ongoing
- Completed
- Cancelled

### Driver Verification
- Not Submitted
- Pending Review
- Verified
- Rejected
- Resubmission Required
- Expired

### Driver Availability
- Available
- Unavailable
- Assigned (derived from active/overlapping assignment; do not rely on a manual toggle alone)

### Payment
- Pending
- Paid (Demo)
- Failed (Demo)
- Refunded (Demo)

## 8. Design Direction

**Visual style:** Modern classic, understated royal, premium but practical.

Suggested palette:
- Deep navy / charcoal for navigation and primary text.
- Champagne gold for restrained accents and primary highlights.
- Warm ivory / off-white for page backgrounds.
- Muted slate for secondary text, borders, and inactive states.
- Green / amber / red only for meaningful statuses.

UI rules:
- Compact content-first layouts.
- Avoid oversized cards, oversized headings, and excessive empty space.
- Use consistent spacing (generally 12–20px between related blocks; larger spacing only between major sections).
- Use compact tables for admin data.
- Use small, purposeful cards for summary values; do not turn every item into a card.
- Keep forms aligned and labels clear.
- Use consistent button sizes and restrained border radii.
- Responsive desktop, tablet, and mobile layouts.
- Use realistic vehicle imagery; avoid decorative image overload.

### Motion
- Subtle page transitions (short fade/slide).
- Small hover lift on clickable vehicle cards.
- Smooth drawer/modal open and close.
- Button loading/pressed feedback.
- Status change feedback.
- Avoid parallax, constant floating elements, long animations, or distracting motion.
- Respect reduced-motion preferences.

## 9. UI Component Plan

Shared:
- `PublicHeader`
- `PublicFooter`
- `AdminSidebar`
- `DriverSidebar`
- `PageHeader`
- `StatusBadge`
- `DataTable`
- `EmptyState`
- `ConfirmDialog`
- `FormField`
- `ImageUpload`
- `DateRangeField`
- `PriceSummary`
- `VehicleCard`
- `BookingSummary`

Feature components:
- `VehicleSearchForm`
- `VehicleSpecifications`
- `BookingForm`
- `PaymentSummary`
- `DriverLicenceUpload`
- `DriverVerificationPanel`
- `DriverAvailabilityToggle`
- `DriverAssignmentDialog`
- `AssignedRentalCard`

## 10. Frontend Architecture and Mock Data Strategy

Use a single replaceable data-provider module:

`src/services/rentalDataProvider.js`

During UI development, this file contains:
- All dummy vehicles.
- All dummy customers.
- All dummy drivers.
- All dummy bookings.
- All dummy payments.
- Mock functions for listing, creating, updating, and assigning records.

UI pages/components must not contain hardcoded business records. They must call exported functions from `rentalDataProvider.js`.

Example functions:
- `getVehicles(filters)`
- `getVehicleById(id)`
- `getBookings(filters)`
- `createBooking(payload)`
- `updateBookingStatus(id, status)`
- `getDrivers(filters)`
- `submitDriverLicence(payload)`
- `updateDriverVerification(id, status)`
- `getEligibleDrivers(bookingId)`
- `assignDriver(bookingId, driverId)`
- `getPayments(filters)`
- `getCustomerBookings(customerId)`
- `getDriverAssignments(driverId)`

**Backend handover:** Keep the exported function names and return shapes stable. When backend is ready, replace the implementation inside this one provider file with API requests (or rename it to an API provider and update one import boundary). UI pages and components should not need to be rewritten. Remove the dummy arrays from this file at that point. Do not scatter mock data across pages, components, constants, or local storage.

For a clean separation, components call service functions through a small `rentalService.js` facade. The facade imports `rentalDataProvider.js` now; later it can import the real API provider. This means backend integration changes the provider implementation, not UI components.

Suggested structure:

```text
src/
  app/
    App.jsx
    routes.jsx
  assets/
    images/
  components/
    common/
    customer/
    admin/
    driver/
  layouts/
    PublicLayout.jsx
    AdminLayout.jsx
    DriverLayout.jsx
  pages/
    customer/
    admin/
    driver/
  services/
    rentalService.js
    rentalDataProvider.js   # SINGLE SOURCE OF ALL MOCK DATA
  styles/
    index.css
```

## 11. UI-Only Technical Rules

- Use React + Vite; use JavaScript unless the existing project already requires TypeScript.
- Use React Router for page navigation.
- Use Tailwind CSS for styling.
- Use reusable components; avoid duplicating layouts.
- Use local state or a small state solution only where required.
- Persist demo interactions only if needed for a realistic preview; do not build a backend substitute.
- Use clearly labelled demo credentials, if login screens are included.
- Use local placeholder/demo images or safe image assets.
- Validate required fields in the UI.
- Do not store real licence images or sensitive personal information in mock data.
- Do not implement real authentication, payment processing, OCR, or background checks.

## 12. Acceptance Criteria

- All agreed customer, admin, and driver pages render and navigate correctly.
- Customer can complete a demo weekly booking.
- Demo booking appears in the admin booking list and customer booking list.
- Admin can change booking status.
- Driver can submit mock licence images and see Pending Review.
- Admin can change mock driver verification status.
- Only verified, available, date-compatible drivers appear in assignment choices.
- Admin can assign a driver to a booking.
- Assignment appears in driver dashboard and relevant booking details.
- Payment status is visible to customer and admin and clearly marked as demo.
- All mock records and mock business logic are isolated in `src/services/rentalDataProvider.js`.
- No unrelated modules or placeholder dashboard widgets are added.
- UI is responsive and follows the approved visual direction.

## Component Reusability & Architecture (Mandatory)

Follow a Shared Components + Separate Panel Pages architecture.

- Create common components only once and reuse them across Customer, Admin and Driver panels wherever functionality is the same.
- Shared components should include VehicleCard, VehicleSummary, VehicleSpecs, BookingCard, BookingStatus, PaymentStatusBadge, DriverProfile, StatusBadge, Button, Modal, FormField and other common UI elements.
- Use props and component composition to handle differences between panels.
- Keep Customer, Admin and Driver pages, layouts and role-specific actions separate.
- Do not create duplicate components for the same functionality in different panel folders.
- Before creating a new component, check whether an existing shared component can be reused.
- Keep business logic in the service layer, not duplicated inside components.

**Goal:** Maximum sensible component reuse, minimum code duplication and easy future maintenance.