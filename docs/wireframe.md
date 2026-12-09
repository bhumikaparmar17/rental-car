# Wireframe Specification
## Weekly Car Rental Management Software — UI Only

**Purpose:** Page-by-page layout blueprint for React UI implementation.  
**Design style:** Modern classic, understated royal, compact, responsive.  
**Scope rule:** Build only the pages and controls listed here. Do not invent additional modules.

---

## 1. Global Design System

### 1.1 Visual direction
- Background: warm ivory / very light neutral.
- Primary surfaces: white or slightly warm white.
- Navigation: deep navy / charcoal.
- Accent: champagne gold, used sparingly.
- Text: dark charcoal with muted slate secondary text.
- Status colors: green for verified/success, amber for pending, red for rejected/failed.

### 1.2 Layout measurements
- Desktop content max width: approximately 1440px.
- Admin/driver sidebar: approximately 228–248px.
- Header height: approximately 64–72px.
- Standard page padding: 24px desktop, 16px tablet, 12–16px mobile.
- Component spacing: 12–16px.
- Major section spacing: 20–24px.
- Table row height: compact, approximately 52–60px.
- Form controls: approximately 42–46px high.
- Avoid giant hero blocks inside dashboards and oversized statistic cards.

### 1.3 Shared patterns
- Page title + one-line description + primary action on the same header row where space allows.
- Use tables for admin lists.
- Use compact status badges.
- Use drawers or small modals for quick actions.
- Use full pages for multi-field forms.
- Use clear empty, loading, and error states.
- Use responsive tables with horizontal scrolling or stacked rows on narrow screens.

---

## 2. Customer Website

### 2.1 Home — `/`
```text
┌─────────────────────────────────────────────────────────────────────┐
│ LOGO       Home   Browse Cars   How It Works   Contact   Sign In     │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  WEEKLY CAR RENTALS                                                 │
│  A clear, concise headline and one short supporting sentence.       │
│                                                                     │
│  [Pickup location] [Pickup date] [Return date] [Find Cars]          │
│                                                                     │
├─────────────────────────────────────────────────────────────────────┤
│  Available for your next trip                         View all      │
│  ┌────────────────┐ ┌────────────────┐ ┌────────────────┐           │
│  │ Vehicle image  │ │ Vehicle image  │ │ Vehicle image  │           │
│  │ Name / model   │ │ Name / model   │ │ Name / model   │           │
│  │ Seats · Auto   │ │ Seats · Auto   │ │ Seats · Auto   │           │
│  │ $___ / week    │ │ $___ / week    │ │ $___ / week    │           │
│  │ View details   │ │ View details   │ │ View details   │           │
│  └────────────────┘ └────────────────┘ └────────────────┘           │
├─────────────────────────────────────────────────────────────────────┤
│  Compact footer: contact details · basic links                      │
└─────────────────────────────────────────────────────────────────────┘
```

Elements:
- Header with logo, Browse Cars, Contact, Sign In.
- Compact hero; avoid full-screen oversized imagery.
- Search fields: pickup location, pickup date, return date.
- Three or four featured vehicles maximum.
- No testimonials, blog, promotions, or extra sections unless requested.

### 2.2 Available Cars — `/cars`
```text
┌─────────────────────────────────────────────────────────────────────┐
│ Header                                                              │
├─────────────────────────────────────────────────────────────────────┤
│ Available Cars                                                      │
│ [Pickup location] [Pickup date] [Return date] [Update Search]       │
│ [Vehicle type ▾] [Sort by ▾]                                        │
│                                                                     │
│ ┌─────────────────────────────────────────────────────────────────┐ │
│ │ Image │ Vehicle name / specifications       │ $___ / week       │ │
│ │       │ Seats · Transmission · Fuel         │ [View Details]    │ │
│ └─────────────────────────────────────────────────────────────────┘ │
│ ┌─────────────────────────────────────────────────────────────────┐ │
│ │ Image │ Vehicle name / specifications       │ $___ / week       │ │
│ │       │ Seats · Transmission · Fuel         │ [View Details]    │ │
│ └─────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────┘
```

Use compact horizontal cards on desktop or a two-column grid if it remains readable. Filters should stay minimal.

### 2.3 Car Details — `/cars/:id`
```text
┌─────────────────────────────────────────────────────────────────────┐
│ Header                                                              │
├─────────────────────────────────────────────────────────────────────┤
│ [Main vehicle image             ]  Vehicle name / model             │
│ [Small image] [Small image]       Key specifications                │
│                                   $___ / week                       │
│                                   [Pickup date] [Return date]       │
│                                   [Continue to Booking]             │
├─────────────────────────────────────────────────────────────────────┤
│ Short vehicle description and essential specifications              │
└─────────────────────────────────────────────────────────────────────┘
```

### 2.4 Booking / Checkout — `/booking/:carId`
```text
┌─────────────────────────────────────────────────────────────────────┐
│ Header                                                              │
├─────────────────────────────────────────────────────────────────────┤
│ Booking Details                         Booking Summary             │
│ ┌──────────────────────────────┐        ┌────────────────────────┐  │
│ │ Full name                    │        │ Vehicle name           │  │
│ │ Email                        │        │ Pickup / return dates  │  │
│ │ Phone                        │        │ Rental duration        │  │
│ │ Pickup location              │        │ Weekly rate            │  │
│ │ Return location              │        │ Fees / tax (if defined)│  │
│ │ Pickup date and time         │        │ Total                  │  │
│ │ Return date and time         │        └────────────────────────┘  │
│ └──────────────────────────────┘                                    │
│ Payment method / demo payment action                                │
│ [Confirm Demo Booking]                                               │
└─────────────────────────────────────────────────────────────────────┘
```

Do not request a driver's licence from the customer if the business model uses company-assigned drivers. Driver licence onboarding belongs to the Driver Panel.

### 2.5 Customer Login / Register — `/login`, `/register`
```text
┌─────────────────────────────────────────────────────────────────────┐
│                         LOGO                                        │
│                 Sign in to your account                             │
│                 [Email]                                             │
│                 [Password]                                          │
│                 [Sign In]                                           │
│                 Create account                                      │
└─────────────────────────────────────────────────────────────────────┘
```

Keep it minimal. Demo authentication only.

### 2.6 Customer Account — `/account`
```text
┌─────────────────────────────────────────────────────────────────────┐
│ Account navigation: My Bookings | Profile                           │
├─────────────────────────────────────────────────────────────────────┤
│ My Bookings                                                         │
│ Booking ref | Vehicle | Rental dates | Amount | Payment | Status    │
│ BK-1001     | Sedan   | 10–17 Dec    | $___   | Paid    | Confirmed │
│                                                                     │
│ Select row → booking detail                                         │
│ Booking detail: vehicle, dates, pickup, payment, assigned driver    │
└─────────────────────────────────────────────────────────────────────┘
```

Do not create a separate customer analytics dashboard.

---

## 3. Admin Dashboard

### 3.1 Shared admin shell
```text
┌───────────────────┬─────────────────────────────────────────────────┐
│ LOGO              │ Top bar: page context             Admin profile  │
├───────────────────┼─────────────────────────────────────────────────┤
│ Overview          │                                                 │
│ Bookings          │                Page content                      │
│ Cars              │                                                 │
│ Drivers           │                                                 │
│ Payments          │                                                 │
│                   │                                                 │
│ Sign out          │                                                 │
└───────────────────┴─────────────────────────────────────────────────┘
```

Use a compact collapsible sidebar. Driver Verification is part of Drivers, and Driver Assignment is an action from Booking Details; do not create unnecessary duplicate navigation items.

### 3.2 Admin Overview — `/admin`
```text
┌─────────────────────────────────────────────────────────────────────┐
│ Overview                                      [Date range, optional] │
│                                                                     │
│ [Active Cars] [Upcoming Bookings] [Needs Review] [Available Drivers]│
│  compact metrics; same height; no oversized cards                   │
│                                                                     │
│ Recent Bookings                                                     │
│ Ref | Customer | Vehicle | Dates | Payment | Booking status         │
│                                                                     │
│ Driver items needing review (small list, only if any)                │
└─────────────────────────────────────────────────────────────────────┘
```

Avoid large charts, revenue graphs, activity feeds, and decorative widgets.

### 3.3 Bookings — `/admin/bookings`
```text
┌─────────────────────────────────────────────────────────────────────┐
│ Bookings                                      [Search booking]       │
│ [All] [Pending] [Confirmed] [Ongoing] [Completed] [Cancelled]       │
│                                                                     │
│ Ref | Customer | Car | Rental dates | Payment | Status | View      │
│ BK1 | Name     | Car | 10–17 Dec    | Paid    | Pending| [Open]    │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

### 3.4 Booking Detail — `/admin/bookings/:id`
```text
┌─────────────────────────────────────────────────────────────────────┐
│ Booking BK-1001                         [Booking status ▾]          │
│ Customer details       Vehicle details       Rental dates            │
│ Payment summary        Pickup / return details                       │
│                                                                     │
│ Assigned Driver                                                     │
│ Driver name · Verification: Verified · Availability: Available      │
│ [Assign / Change Driver]                                            │
│                                                                     │
│ [Save Status]                                                       │
└─────────────────────────────────────────────────────────────────────┘
```

Assignment dialog:
```text
┌─────────────────────────────────────────────────────┐
│ Assign a driver                                     │
│ Eligible drivers for the full booking date range   │
│ ○ Driver A | Verified | Available                   │
│ ○ Driver B | Verified | Available                   │
│ Ineligible drivers are not selectable.              │
│ [Cancel]                              [Assign]       │
└─────────────────────────────────────────────────────┘
```

### 3.5 Cars — `/admin/cars`
```text
┌─────────────────────────────────────────────────────────────────────┐
│ Cars                                               [+ Add Car]      │
│ Search cars                                                         │
│ Image | Vehicle | Registration | Weekly rate | Status | Actions     │
│                                                                     │
│ Add/Edit form: name, model, image, reference/registration,          │
│ seats, transmission, weekly rate, active/inactive                   │
└─────────────────────────────────────────────────────────────────────┘
```

### 3.6 Drivers — `/admin/drivers`
```text
┌─────────────────────────────────────────────────────────────────────┐
│ Drivers                                                             │
│ [Search] [Verification status ▾] [Availability ▾]                   │
│ Name | Phone | Licence status | Expiry | Availability | View        │
│                                                                     │
│ Select driver → details panel                                       │
│ Licence front/back preview                                          │
│ Licence number and expiry                                           │
│ [Mark Verified] [Reject] [Request Resubmission]                     │
└─────────────────────────────────────────────────────────────────────┘
```

The driver detail view must make it clear that a UI review is not a real external background check. Do not label a driver “background checked” unless a real provider result exists.

### 3.7 Payments — `/admin/payments`
```text
┌─────────────────────────────────────────────────────────────────────┐
│ Payments                                                            │
│ [Search booking/customer] [Status ▾]                                 │
│ Booking ref | Customer | Amount | Method | Date | Status            │
└─────────────────────────────────────────────────────────────────────┘
```

No real charge, capture, refund, or gateway configuration in this UI phase.

---

## 4. Driver Dashboard

### 4.1 Shared driver shell
```text
┌───────────────────┬─────────────────────────────────────────────────┐
│ LOGO              │ Driver portal                     Driver profile│
├───────────────────┼─────────────────────────────────────────────────┤
│ Overview          │                                                 │
│ My Licence        │                Page content                      │
│ Availability      │                                                 │
│ Assigned Rentals  │                                                 │
│ Rental History    │                                                 │
│ Sign out          │                                                 │
└───────────────────┴─────────────────────────────────────────────────┘
```

### 4.2 Driver Overview — `/driver`
```text
┌─────────────────────────────────────────────────────────────────────┐
│ Welcome, Driver                                                     │
│ Verification: [Pending / Verified / Rejected]                       │
│ Availability: [Available / Unavailable]                             │
│                                                                     │
│ Next Assigned Rental                                                │
│ Vehicle | Booking dates | Pickup location | [View Details]         │
└─────────────────────────────────────────────────────────────────────┘
```

Keep the overview compact; no charts or unrelated performance metrics.

### 4.3 My Licence — `/driver/licence`
```text
┌─────────────────────────────────────────────────────────────────────┐
│ Driving Licence                                                     │
│ Licence number [________________]   Expiry date [__________]        │
│                                                                     │
│ Front of licence                 Back of licence                    │
│ [Upload / Preview]               [Upload / Preview]                 │
│                                                                     │
│ Verification status: Not Submitted / Pending / Verified / Rejected  │
│ [Submit for Review]                                                  │
└─────────────────────────────────────────────────────────────────────┘
```

For the UI phase, file selection and preview are simulated locally. Do not send or retain real personal documents.

### 4.4 Availability — `/driver/availability`
```text
┌─────────────────────────────────────────────────────────────────────┐
│ My Availability                                                     │
│ Current status: [Available / Unavailable]                           │
│ [Toggle status]                                                      │
│ Note: assigned rental dates remain blocked from new assignments.   │
└─────────────────────────────────────────────────────────────────────┘
```

### 4.5 Assigned Rentals — `/driver/rentals`
```text
┌─────────────────────────────────────────────────────────────────────┐
│ Assigned Rentals                                                     │
│                                                                     │
│ Upcoming / Active                                                   │
│ Booking ref | Vehicle | Start–End | Pickup | Status | View           │
│                                                                     │
│ Rental details: vehicle, dates, pickup/return location,             │
│ booking reference, and relevant customer contact if permitted.       │
└─────────────────────────────────────────────────────────────────────┘
```

### 4.6 Rental History — `/driver/history`
```text
┌─────────────────────────────────────────────────────────────────────┐
│ Rental History                                                      │
│ Booking ref | Vehicle | Rental dates | Status                        │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 5. Cross-Panel UI State Changes

| User action | Customer view | Admin view | Driver view |
|---|---|---|---|
| Customer submits booking | Booking appears in My Bookings | New booking appears | No change |
| Demo payment succeeds | Payment shows Paid (Demo) | Payment shows Paid (Demo) | No change |
| Admin confirms booking | Status updates | Status updates | No change until assigned |
| Driver submits licence | No change | Driver appears as Pending Review | Pending Review |
| Admin verifies driver | No change | Driver shows Verified | Verified status appears |
| Admin assigns driver | Assigned driver appears on booking if permitted | Booking shows assigned driver | Rental appears in Assigned Rentals |
| Admin completes rental | Booking shows Completed | Booking shows Completed | Rental moves to History |

---

## 6. Responsive Behaviour

- **Desktop:** sidebar + main content; tables visible in full.
- **Tablet:** narrower sidebar or collapsible navigation; forms may use two columns.
- **Mobile:** compact top navigation/drawer; forms one column; tables become horizontally scrollable or compact stacked records.
- Customer vehicle cards become one column on small screens.
- Booking checkout stacks summary below the form on mobile.
- Avoid horizontal overflow except inside intentionally scrollable tables.

## 7. Motion and Interaction

- 150–220ms transitions for hover, dropdown, tabs, and buttons.
- Subtle fade/slide on page entry.
- Small hover elevation on vehicle cards only.
- Smooth drawer/modal transitions.
- Skeleton or small spinner for simulated loading.
- Toast feedback for mock actions.
- No large animated backgrounds, parallax, continuous motion, or excessive bouncing.
- Respect reduced-motion settings.

## 8. UI-Only Data Boundary

All dummy records and simulated service functions live in:

`src/services/rentalDataProvider.js`

No dummy booking, car, driver, customer, or payment records should be declared inside page or component files.

Suggested service calls:
- Customer pages call `getVehicles`, `getVehicleById`, `createBooking`, `getCustomerBookings`.
- Admin pages call `getBookings`, `updateBookingStatus`, `getDrivers`, `updateDriverVerification`, `getEligibleDrivers`, `assignDriver`, `getPayments`, `getVehicles`.
- Driver pages call `getDriverProfile`, `submitDriverLicence`, `setDriverAvailability`, `getDriverAssignments`, `getDriverHistory`.

Keep function signatures and response shapes stable so the mock provider can be replaced with a real API provider without rewriting the UI.

---

## 9. Final UI Build Checklist

- [ ] Customer pages and navigation work.
- [ ] Admin pages and navigation work.
- [ ] Driver pages and navigation work.
- [ ] Weekly rate is clearly shown.
- [ ] Date selection and mock price calculation work.
- [ ] Demo booking is visible to customer and admin.
- [ ] Demo payment state is visible to customer and admin.
- [ ] Driver can upload/preview mock licence images.
- [ ] Admin can update driver verification status.
- [ ] Assignment list excludes unverified and date-conflicting drivers.
- [ ] Assignment appears in admin, driver, and relevant customer booking views.
- [ ] All mock data is isolated in one provider file.
- [ ] Responsive layouts work without excessive spacing.
- [ ] No unrequested modules, charts, or decorative dashboard cards exist.

## Shared Component Reuse Guidelines

All panels must use a common reusable component library.

| Shared Component | Customer | Admin | Driver |
|---|---|---|---|
| VehicleSummary | Yes | Yes | Yes |
| VehicleSpecs | Yes | Yes | Yes |
| VehicleCard | Yes | Yes | Where useful |
| BookingCard | Yes | Yes | Yes |
| BookingStatus | Yes | Yes | Yes |
| PaymentStatusBadge | Yes | Yes | No |
| DriverProfile | Assigned driver | Yes | Own profile |
| DriverVerificationStatus | No | Yes | Yes |
| Button / Modal / Form Controls | Yes | Yes | Yes |

**Rules:**
1. Build each shared component once.
2. Reuse it across panels through props and composition.
3. Keep panel-specific pages, layouts and actions separate.
4. Never copy-paste the same component into multiple panel folders.
5. Do not force reuse when functionality is genuinely different.

Example: VehicleSummary.jsx should be one shared component used by Customer Car Details, Admin Booking Details and Driver Assigned Rentals.