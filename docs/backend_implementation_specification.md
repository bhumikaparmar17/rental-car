# CrownDrive Car Rental

# Backend Implementation Specification

**Version:** 1.0  
**Project:** CrownDrive Car Rental  
**Backend Stack:** Node.js + Express.js + Prisma ORM + MySQL  
**Image Storage:** Cloudinary  
**Language:** JavaScript  
**Implementation Tool:** Claude

---

# 1. PROJECT OBJECTIVE

We are developing the backend for the existing CrownDrive Car Rental application.

The current project already has a working frontend built with React, Vite and Tailwind CSS.

The frontend contains three panels:

1. Customer Panel
2. Driver Panel
3. Admin Panel

Currently, the frontend uses mock data and browser `localStorage` for data persistence. There is no real backend, API or database.

Our objective is to develop a secure, properly structured and minimal backend that supports the existing frontend functionality.

The backend must be developed using:

- Node.js
- Express.js
- JavaScript
- Prisma ORM
- MySQL Database
- JWT Authentication
- bcrypt Password Hashing
- Cloudinary Image Storage
- Multer File Upload Handling

## Most Important Rule

**The existing frontend defines the project scope.**

Do not add unnecessary functionality, modules, database tables, APIs or infrastructure.

Do not redesign or rewrite the existing frontend.

Build only what is required by the current Customer, Driver and Admin panels.

---

# 2. PROJECT SCOPE

The backend must support only the existing functionality of CrownDrive Car Rental.

## 2.1 Public Website

Required functionality:

- Display available vehicles.
- Display vehicle details.
- Show vehicle images.
- Display vehicle pricing.
- Customer registration.
- Customer login.
- Start a booking for a selected vehicle.

## 2.2 Customer Panel

Required functionality:

- Customer dashboard.
- Display active, upcoming and previous bookings.
- View booking details.
- View booking status.
- Edit booking dates when permitted.
- Cancel eligible bookings.
- View payment history.
- View and update customer profile.
- View assigned driver information when applicable.
- View vehicle information associated with bookings.

Customers must only access their own records.

## 2.3 Driver Panel

Required functionality:

- Driver dashboard.
- View profile.
- Submit driving licence details.
- Upload licence front image.
- Upload licence back image.
- View licence verification status.
- View licence expiry information.
- Update availability.
- View assigned rentals.
- View completed rental history.
- View booking details relevant to assigned rentals.

Drivers must only access their own records.

## 2.4 Admin Panel

Required functionality:

- Admin dashboard.
- View booking statistics.
- View recent bookings.
- Manage bookings.
- Search and filter bookings.
- View booking details.
- Update permitted booking statuses.
- Manage vehicles.
- Add vehicles.
- Edit vehicles.
- Activate or deactivate vehicles.
- Delete vehicles only when safe and appropriate.
- Upload and manage vehicle images.
- Manage drivers.
- Add and edit driver records.
- Review submitted driving licences.
- Approve or reject licence verification.
- Request licence resubmission.
- Manage driver availability.
- View eligible drivers for bookings.
- Assign drivers to bookings.
- View payment records.
- Manage existing demo payment statuses where required.
- Manage admin profile.

Only Admin can access administrative operations.

## 2.5 Notifications

The existing frontend displays notifications using booking and driver information.

For the initial backend:

- Do not create a separate notification management module.
- Do not create a notification table.
- Do not build a separate notification system.
- Derive notification information from existing booking and driver records if the frontend requires it.

---

# 3. APPROVED TECHNOLOGY STACK

Use only the following technologies unless an additional dependency is genuinely necessary and approved.

| Technology | Purpose                      |
| ---------- | ---------------------------- |
| Node.js    | Backend runtime              |
| Express.js | REST API framework           |
| JavaScript | Backend programming language |
| Prisma ORM | Database ORM                 |
| MySQL      | Relational database          |
| JWT        | Authentication               |
| bcrypt     | Password hashing             |
| Cloudinary | Vehicle image storage        |
| Multer     | File upload handling         |

## Technology Restrictions

- Use JavaScript, not TypeScript.
- Do not use Next.js.
- Do not use React Native.
- Do not introduce microservices.
- Do not introduce Redis.
- Do not introduce Docker unless specifically required.
- Do not introduce unnecessary queues or background workers.
- Do not add a separate repository layer.
- Do not add unnecessary third-party services.

Keep the architecture straightforward and maintainable.

---

# 4. REQUIRED BACKEND FOLDER STRUCTURE

Follow this exact backend folder structure.

Do not unnecessarily increase the number of folders or files.

```text
backend/
│
├── prisma/
│   ├── schema.prisma
│   ├── seed.js
│   └── migrations/
│
├── src/
│   │
│   ├── config/
│   │   ├── db.js
│   │   └── cloudinary.js
│   │
│   ├── components/
│   │
│   ├── routes/
│   │
│   ├── controllers/
│   │
│   ├── services/
│   │
│   ├── middleware/
│   │
│   ├── app.js
│   └── server.js
│
├── .env
├── .env.example
├── .gitignore
└── package.json
```

## 4.1 prisma/

Contains:

- `schema.prisma`
- `seed.js`
- `migrations/`

Responsibilities:

- Database schema.
- Database relationships.
- Prisma migrations.
- Initial database seeding.

## 4.2 config/

Contains:

- `db.js`
- `cloudinary.js`

Responsibilities:

`db.js`

- Initialize Prisma Client.
- Export a reusable Prisma database connection.
- Avoid creating multiple unnecessary Prisma Client instances.

`cloudinary.js`

- Configure Cloudinary.
- Read credentials from environment variables.
- Export the configured Cloudinary instance.

## 4.3 components/

Contains small reusable backend utilities.

Examples:

- ApiError.js
- ApiResponse.js
- generateReference.js

Rules:

- Keep this folder minimal.
- Do not put business logic here.
- Do not duplicate service functionality.

## 4.4 routes/

Contains API route definitions.

Examples:

- auth.routes.js
- user.routes.js
- vehicle.routes.js
- booking.routes.js
- payment.routes.js
- driver.routes.js
- assignment.routes.js
- location.routes.js

Responsibilities:

- Define API endpoints.
- Apply authentication middleware.
- Apply role authorization.
- Connect endpoints with controllers.

## 4.5 controllers/

Contains request and response handling.

Examples:

- auth.controller.js
- user.controller.js
- vehicle.controller.js
- booking.controller.js
- payment.controller.js
- driver.controller.js
- assignment.controller.js
- location.controller.js

Responsibilities:

- Receive HTTP requests.
- Validate request structure.
- Call appropriate services.
- Return API responses.
- Forward errors to centralized error middleware.

Controllers should not contain large business logic or direct complex database operations.

## 4.6 services/

Contains business logic and Prisma database operations.

Examples:

- auth.service.js
- user.service.js
- vehicle.service.js
- booking.service.js
- payment.service.js
- driver.service.js
- assignment.service.js
- cloudinary.service.js

Responsibilities:

- Business rule implementation.
- Database queries through Prisma.
- Data validation related to business operations.
- Booking availability checks.
- Driver eligibility checks.
- Cloudinary upload and deletion operations.
- Database transactions where required.

## 4.7 middleware/

Contains:

- auth.middleware.js
- role.middleware.js
- upload.middleware.js
- error.middleware.js

Responsibilities:

- JWT authentication.
- Role authorization.
- Multer upload handling.
- Centralized error handling.

## 4.8 app.js

Responsibilities:

- Initialize Express.
- Configure JSON parsing.
- Configure CORS.
- Register API routes.
- Register error middleware.
- Export the Express application.

## 4.9 server.js

Responsibilities:

- Start the backend server.
- Handle server startup.
- Handle graceful shutdown.
- Use the configured application.

---

# 5. MYSQL DATABASE STRUCTURE

Use Prisma ORM to manage the MySQL database.

Initially, create only the following **8 application tables**.

Do not add unnecessary tables.

## Table 1: User

Purpose:

Store all three types of user accounts.

Roles:

- CUSTOMER
- DRIVER
- ADMIN

Required fields:

| Field        | Purpose                   |
| ------------ | ------------------------- |
| id           | Primary key               |
| name         | User name                 |
| email        | Unique email              |
| phone        | Phone number              |
| address      | Nullable address          |
| passwordHash | Hashed password           |
| role         | CUSTOMER / DRIVER / ADMIN |
| createdAt    | Creation timestamp        |
| updatedAt    | Update timestamp          |

Important:

- Email must be unique.
- Password must always be hashed.
- Never store plaintext passwords.
- Never return passwordHash in API responses.

## Table 2: DriverProfile

Purpose:

Store additional driver-specific information.

Required fields:

| Field              | Purpose                      |
| ------------------ | ---------------------------- |
| id                 | Primary key                  |
| userId             | Foreign key referencing User |
| availability       | Driver availability          |
| verificationStatus | Licence verification status  |
| adminNotes         | Optional admin notes         |
| createdAt          | Creation timestamp           |
| updatedAt          | Update timestamp             |

Relationship:

One User can have one DriverProfile.

Only users with the DRIVER role should have a DriverProfile.

## Table 3: DriverLicence

Purpose:

Store driver licence submission information.

Required fields:

| Field                  | Purpose                  |
| ---------------------- | ------------------------ |
| id                     | Primary key              |
| driverProfileId        | Foreign key              |
| licenceNumber          | Licence number           |
| expiryDate             | Licence expiry date      |
| frontDocumentReference | Front document reference |
| backDocumentReference  | Back document reference  |
| createdAt              | Creation timestamp       |
| updatedAt              | Update timestamp         |

Important:

- Support licence resubmission if required by the existing workflow.
- Do not expose licence documents publicly.
- Do not expose licence numbers to customers unless explicitly approved.
- Use protected storage for licence documents.

## Table 4: Location

Purpose:

Store available pickup and return locations.

Required fields:

| Field     | Purpose            |
| --------- | ------------------ |
| id        | Primary key        |
| name      | Location name      |
| createdAt | Creation timestamp |
| updatedAt | Update timestamp   |

Location name should be unique.

Only include additional address fields if the existing frontend requires them.

## Table 5: Vehicle

Purpose:

Store car information.

Required fields:

| Field        | Purpose                    |
| ------------ | -------------------------- |
| id           | Primary key                |
| name         | Vehicle name               |
| model        | Vehicle model              |
| type         | Vehicle type               |
| registration | Unique registration number |
| seats        | Seating capacity           |
| transmission | Transmission type          |
| fuel         | Fuel type                  |
| weeklyRate   | Weekly rental price        |
| locationId   | Vehicle location relation  |
| active       | Active/inactive status     |
| description  | Vehicle description        |
| createdAt    | Creation timestamp         |
| updatedAt    | Update timestamp           |

Important:

- Registration must be unique.
- Weekly rate must use a decimal database type.
- Inactive vehicles must not appear in public available vehicle listings.
- Existing bookings should retain historical vehicle information when a vehicle is deactivated.

## Table 6: VehicleImage

Purpose:

Store vehicle gallery image references.

Required fields:

| Field     | Purpose               |
| --------- | --------------------- |
| id        | Primary key           |
| vehicleId | Foreign key           |
| imageUrl  | Cloudinary secure URL |
| publicId  | Cloudinary public ID  |
| sortOrder | Gallery ordering      |
| createdAt | Creation timestamp    |
| updatedAt | Update timestamp      |

Important:

- Actual image files must be stored on Cloudinary.
- MySQL stores only the image URL and public ID.
- Support multiple vehicle images if required by the current frontend.
- Support image ordering.

## Table 7: Booking

Purpose:

Store vehicle rental bookings.

Required fields:

| Field            | Purpose                           |
| ---------------- | --------------------------------- |
| id               | Primary key                       |
| reference        | Unique booking reference          |
| customerId       | Customer User foreign key         |
| vehicleId        | Vehicle foreign key               |
| driverId         | Optional assigned driver relation |
| pickupLocationId | Pickup location foreign key       |
| returnLocationId | Return location foreign key       |
| pickupDate       | Pickup date                       |
| returnDate       | Return date                       |
| pickupTime       | Pickup time                       |
| returnTime       | Return time                       |
| weeks            | Charged rental weeks              |
| weeklyRate       | Historical weekly price snapshot  |
| totalAmount      | Booking total                     |
| status           | Booking status                    |
| createdAt        | Creation timestamp                |
| updatedAt        | Update timestamp                  |

Add contact snapshot fields only if required by the existing frontend workflow.

Important:

- Booking reference must be unique.
- Booking must belong to a customer.
- Booking must reference a vehicle.
- Assigned driver should be optional.
- Store the weekly rate snapshot so future vehicle price changes do not modify historical bookings.
- Generate booking references on the backend.

## Table 8: Payment

Purpose:

Store payment information.

Required fields:

| Field       | Purpose             |
| ----------- | ------------------- |
| id          | Primary key         |
| bookingId   | Booking foreign key |
| amount      | Payment amount      |
| method      | Payment method      |
| status      | Payment status      |
| paymentDate | Payment date        |
| createdAt   | Creation timestamp  |
| updatedAt   | Update timestamp    |

Important:

- This is only for the existing demo payment functionality.
- Do not integrate Stripe, Razorpay or another real payment gateway.
- Decide whether one or multiple payment records per booking are required by the current frontend flow.
- Use Decimal for money.

---

# 6. DATABASE RELATIONSHIPS

Implement proper Prisma relationships.

Required relationships:

```text
User
 │
 ├── DriverProfile
 │       │
 │       └── DriverLicence
 │
 └── Booking
         │
         ├── Vehicle
         │      │
         │      └── VehicleImage
         │
         ├── Payment
         │
         ├── Pickup Location
         │
         ├── Return Location
         │
         └── Assigned Driver
```

Relationship requirements:

1. One User can have one DriverProfile.
2. One DriverProfile belongs to one User.
3. One DriverProfile can have licence submission records if resubmission history is required.
4. One Vehicle can have multiple VehicleImage records.
5. One Customer can have multiple Bookings.
6. One Vehicle can have multiple Bookings over time.
7. One Booking belongs to one Customer.
8. One Booking belongs to one Vehicle.
9. One Booking can have zero or one assigned Driver.
10. One Booking references pickup and return locations.
11. Booking can have payment records according to the confirmed payment workflow.

## Database indexes and constraints

Add appropriate constraints:

- User.email UNIQUE
- Vehicle.registration UNIQUE
- Booking.reference UNIQUE
- Location.name UNIQUE
- DriverProfile.userId UNIQUE

Recommended booking indexes:

- Booking(vehicleId, pickupDate, returnDate)
- Booking(driverId, pickupDate, returnDate)
- Booking(customerId)
- Booking(status)

Use foreign keys and appropriate delete behaviours.

Do not cascade-delete historical bookings or payments when a vehicle or user is removed.

Prefer deactivation or restricted deletion where historical records depend on the entity.

## Database normalization rules

- Avoid storing duplicate payment status in Booking if it can be derived from Payment.
- Avoid storing driver Assigned availability separately if it can be derived from active assignments.
- Do not store monetary values using floating-point database types.
- Use Prisma Decimal for money.
- Use transactions for operations involving multiple related records.

---

# 7. PRISMA ORM IMPLEMENTATION

Prisma ORM is mandatory.

Required files:

```text
backend/
└── prisma/
    ├── schema.prisma
    ├── seed.js
    └── migrations/
```

## schema.prisma

Must contain:

- MySQL datasource.
- Prisma Client generator.
- All eight database models.
- Enums for roles and statuses.
- Primary keys.
- Foreign keys.
- Relations.
- Unique constraints.
- Indexes.
- Appropriate timestamps.

Use syntax compatible with the installed Prisma major version.

## Database migrations

Use Prisma migrations.

Initial database setup:

```bash
npx prisma generate

npx prisma migrate dev --name init
```

Rules:

- Keep migration history.
- Never delete migration history to fix a schema issue.
- Never edit migrations already applied to a shared or production database.
- Create a new migration when schema changes are needed.
- Never run destructive commands against production without explicit approval.

---

# 8. PRISMA SEED.JS — REQUIRED FROM THE BEGINNING

The `seed.js` file must be created during the initial backend setup.

Location:

```text
backend/prisma/seed.js
```

Purpose:

Insert required initial data into the database.

Initially seed:

1. Initial Admin account.
2. Approved existing pickup/return locations.

Demo vehicles and drivers should only be seeded if explicitly required.

## Seed rules

- Use upsert or equivalent safe logic.
- Seed must be idempotent.
- Running seed multiple times must not create duplicate records.
- Read initial Admin credentials from environment variables.
- Hash the initial Admin password using bcrypt.
- Never hardcode real passwords.
- Never reset an existing Admin password every time seed runs.
- Never delete existing records.
- Never truncate tables.
- Never overwrite production data.
- Do not run seed.js automatically every time the Express server starts.

Run seed explicitly when required.

Example:

```bash
npx prisma db seed
```

Use the seed configuration supported by the installed Prisma version.

Also document:

```bash
npx prisma studio
```

---

# 9. CLOUDINARY IMAGE INTEGRATION

Cloudinary is mandatory for vehicle images.

Do not store vehicle image files as Base64 in MySQL or localStorage.

## Cloudinary configuration

Create:

```text
src/config/cloudinary.js
```

Environment variables:

```env
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

Never expose these credentials to the frontend.

## Image upload architecture

```text
Admin selects vehicle image
          |
          v
React Frontend
          |
          v
Express API
          |
          v
Multer Upload Middleware
          |
          v
Cloudinary Service
          |
          v
Cloudinary Storage
          |
          v
Cloudinary secure_url + public_id
          |
          v
Prisma ORM
          |
          v
MySQL VehicleImage Table
```

## Vehicle image upload requirements

1. Admin selects vehicle images.
2. Frontend sends multipart/form-data to backend.
3. Multer receives the uploaded files.
4. Backend validates file type.
5. Backend validates file size.
6. Backend uploads files to Cloudinary.
7. Cloudinary returns secure URL and public ID.
8. Backend saves the references in VehicleImage.
9. Frontend receives the saved image information.
10. Frontend displays the Cloudinary image URL.

## Image management requirements

Support only required vehicle image operations:

- Upload vehicle image.
- Upload multiple images if required by the existing gallery.
- Replace vehicle image.
- Delete vehicle image.
- Maintain gallery order.

When replacing or deleting an image:

- Delete the old Cloudinary asset where appropriate.
- Update the database record safely.
- Handle partial upload/database failures.
- Avoid leaving broken image references.

## Driver licence documents

Driver licence images are sensitive personal documents.

Do not treat them like public vehicle images.

Requirements:

- Use private or restricted Cloudinary delivery.
- Protect access through authenticated backend endpoints.
- Do not expose licence URLs publicly.
- Do not expose licence numbers to customers unless approved.
- Validate upload type and size.
- Never send Cloudinary credentials to the browser.

Keep Cloudinary integration limited to the current requirements.

---

# 10. AUTHENTICATION AND AUTHORIZATION

Use JWT authentication and bcrypt password hashing.

Supported roles:

```text
CUSTOMER
DRIVER
ADMIN
```

Required authentication operations:

- Register.
- Login.
- Logout.
- Get current logged-in user.

Required middleware:

```text
auth.middleware.js
role.middleware.js
```

## Authentication rules

- Hash passwords using bcrypt.
- Never store plaintext passwords.
- Never return passwordHash.
- Use JWT secret from environment variables.
- Configure token expiry.
- Document logout/token invalidation behaviour.
- Protect all private routes.
- Validate the logged-in user on the server.

## Authorization rules

Customer:

- Access own profile.
- Access own bookings.
- Access own payments.
- Cannot access another customer's records.
- Cannot access Admin APIs.
- Cannot access Driver management APIs.

Driver:

- Access own profile.
- Submit own licence information.
- Update own availability.
- View own assignments.
- View own rental history.
- Cannot access another driver's private records.
- Cannot access Admin APIs.

Admin:

- Manage vehicles.
- Manage bookings.
- Manage drivers.
- Review licence verification.
- Assign drivers.
- Manage demo payment records.
- View required dashboard data.

Important:

Never trust role, userId or ownership information supplied by the browser.

Use the authenticated JWT identity and enforce ownership on the backend.

---

# 11. REQUIRED API ROUTES

Use a consistent API prefix:

```text
/api/v1
```

The following operations are required by the existing frontend.

Exact request and response payloads must be checked against actual frontend service calls before implementation.

## 11.1 Auth APIs

```text
POST   /api/v1/auth/register
POST   /api/v1/auth/login
POST   /api/v1/auth/logout
GET    /api/v1/auth/me
```

Access:

- Register and login: Public.
- Logout and current user: Authenticated.

## 11.2 User/Profile APIs

```text
GET    /api/v1/me
PATCH  /api/v1/me
```

Access:

Authenticated users.

Users can only access their own profile.

## 11.3 Vehicle APIs

```text
GET    /api/v1/vehicles
GET    /api/v1/vehicles/:id
GET    /api/v1/locations
```

Access:

Public.

Only active vehicles should appear in public listings.

## 11.4 Admin Vehicle APIs

```text
POST    /api/v1/admin/vehicles
PATCH   /api/v1/admin/vehicles/:id
DELETE  /api/v1/admin/vehicles/:id
```

Image operations:

```text
POST    /api/v1/admin/vehicles/:id/images
DELETE  /api/v1/admin/vehicles/:id/images/:imageId
PATCH   /api/v1/admin/vehicles/:id/images/order
```

Access:

Admin only.

Use deactivation or safe deletion where historical bookings reference the vehicle.

## 11.5 Customer Booking APIs

```text
POST    /api/v1/bookings
GET     /api/v1/me/bookings
GET     /api/v1/bookings/:id
PATCH   /api/v1/bookings/:id/dates
POST    /api/v1/bookings/:id/cancel
```

Access:

Customer only.

Customers can access their own bookings only.

## 11.6 Admin Booking APIs

```text
GET     /api/v1/admin/bookings
GET     /api/v1/admin/bookings/:id
PATCH   /api/v1/admin/bookings/:id/status
```

Access:

Admin only.

Status changes must follow approved business rules.

## 11.7 Payment APIs

```text
GET     /api/v1/me/payments
GET     /api/v1/admin/payments
PATCH   /api/v1/admin/payments/:id
```

Access:

- Customer: Own payment history.
- Admin: Required payment management operations.

Do not implement a real payment gateway.

## 11.8 Driver Management APIs

```text
GET     /api/v1/admin/drivers
POST    /api/v1/admin/drivers
PATCH   /api/v1/admin/drivers/:id
PATCH   /api/v1/admin/drivers/:id/verification
```

Access:

Admin only.

## 11.9 Driver Portal APIs

```text
PUT     /api/v1/driver/licence
PATCH   /api/v1/driver/availability
GET     /api/v1/driver/assignments
GET     /api/v1/driver/history
```

Access:

Driver only.

## 11.10 Assignment APIs

```text
GET     /api/v1/admin/bookings/:id/eligible-drivers
PUT     /api/v1/admin/bookings/:id/driver
```

Access:

Admin only.

The assignment operation must revalidate driver eligibility on the server.

---

# 12. EXISTING BUSINESS RULES

The following rules were identified in the current frontend audit.

Preserve them where confirmed, but fix unsafe or incorrect implementation behaviour.

## 12.1 Weekly Rental Pricing

Current formula:

```javascript
const weeks = Math.ceil(rentalDays / 7);
const total = weeks * weeklyRate;
```

Minimum charged duration is currently one week.

Do not silently change this formula.

The owner must confirm how incomplete weeks should be charged before final pricing implementation.

## 12.2 Booking Statuses

Existing statuses:

```text
Pending
Confirmed
Active / Ongoing
Completed
Cancelled
```

Do not invent additional booking statuses.

Create an explicit status transition validator.

Do not allow arbitrary status changes.

## 12.3 Payment Statuses

Existing demo payment outcomes:

```text
Pending
Paid
Failed
Refunded
```

Payment is currently simulated.

No real gateway integration.

## 12.4 Vehicle Availability

Current rule:

- Completed bookings do not block vehicle availability.
- Cancelled bookings do not block vehicle availability.
- Other applicable booking statuses block overlapping dates.

The server must check date overlap during booking creation and date changes.

Do not rely on frontend checks.

## 12.5 Customer Booking Permissions

Currently, customers can edit dates or cancel bookings only when booking status is:

- Pending
- Confirmed

Enforce ownership and status checks on the backend.

## 12.6 Driver Verification Statuses

Existing statuses:

```text
Not Submitted
Pending Review
Verified
Rejected
Resubmission Required
```

Do not add new statuses unless approved.

## 12.7 Driver Eligibility

A driver is eligible only when:

- Licence verification status is Verified.
- Driver is Available.
- Licence is valid.
- Driver has no overlapping assignment for the requested period.

Recheck all these conditions when actually assigning the driver.

Do not only check eligibility while generating the driver list.

---

# 13. BUSINESS DECISIONS THAT REQUIRE CONFIRMATION

Claude must not invent answers to these questions.

If an unresolved decision blocks correct implementation, stop and ask.

| No. | Decision           | Question                                                                                                                |
| --- | ------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| 1   | Partial week       | If a customer rents for 8 days, should they pay for 2 full weeks or use another calculation?                            |
| 2   | Minimum rental     | Is the minimum rental duration 7 days or another duration?                                                              |
| 3   | Tax and deposit    | Are taxes, deposits or additional fees required?                                                                        |
| 4   | Same-day turnover  | Can another customer pick up the vehicle on the date the previous booking returns?                                      |
| 5   | Status transitions | Which booking status changes are permitted?                                                                             |
| 6   | Failed payment     | Should a booking remain Pending when demo payment fails?                                                                |
| 7   | Cancellation       | What happens to a Paid payment when an Admin cancels a booking?                                                         |
| 8   | Date modification  | What happens when modified dates increase or decrease the rental price?                                                 |
| 9   | Driver requirement | Is a driver mandatory for every booking?                                                                                |
| 10  | Driver visibility  | When should customers see assigned driver information?                                                                  |
| 11  | Licence privacy    | Should customers ever see a driver's licence number?                                                                    |
| 12  | Locations          | Can customers choose any pickup hub, or only the vehicle's assigned location?                                           |
| 13  | Currency           | Confirm the intended currency. The audit raised USD as a question.                                                      |
| 14  | Expired licence    | Should Expired be added as a new licence status? It is mentioned in an older PRD but not implemented in the audited UI. |
| 15  | Price filter       | Should a vehicle price filter be added? It appears in the older PRD but not the audited UI.                             |

Do not add features based only on outdated documentation.

---

# 14. CRITICAL VALIDATION AND SECURITY REQUIREMENTS

The audit identified several existing frontend problems.

The backend must prevent these issues from affecting real data.

## Booking validation

- Reject invalid rental dates.
- Reject return dates earlier than pickup dates.
- Apply approved past-date restrictions.
- Reject inactive vehicles.
- Check overlapping bookings on the server.
- Prevent duplicate overlapping bookings.
- Revalidate vehicle availability inside the booking transaction.
- Prevent invalid booking status transitions.
- Generate unique booking references on the server.

## Driver validation

- Licence must be submitted before approval.
- Licence must be valid and not expired.
- Required licence documents must be present.
- Driver must be Verified before assignment.
- Driver must be Available.
- Driver must not have another overlapping assignment.
- Revalidate eligibility during assignment, not only during driver listing.

## Payment validation

- Never trust the payment amount sent by the browser.
- Calculate booking totals on the server.
- Keep demo payment status transitions consistent.
- Apply refund rules only after they are confirmed.
- Do not create fake real-payment confirmation.

## Vehicle validation

- Enforce unique registration numbers.
- Validate required vehicle fields.
- Validate image uploads.
- Prevent inactive vehicles from new bookings.
- Preserve historical booking information when vehicles are deactivated.

## Data privacy

- Never expose password hashes.
- Never expose JWT secrets.
- Never expose Cloudinary secrets.
- Never expose private licence documents publicly.
- Never allow customers to access another customer's bookings or payments.
- Never allow drivers to access another driver's private information.

---

# 15. ERROR HANDLING AND API RESPONSE STRUCTURE

Use centralized error handling.

Required middleware:

```text
error.middleware.js
```

Use appropriate HTTP status codes:

| Status | Purpose                 |
| ------ | ----------------------- |
| 200    | Successful request      |
| 201    | Record created          |
| 400    | Invalid request         |
| 401    | Authentication required |
| 403    | Access denied           |
| 404    | Record not found        |
| 409    | Business conflict       |
| 500    | Internal server error   |

Requirements:

- Consistent JSON response structure.
- Proper validation messages.
- No exposed stack traces in production.
- No exposed database credentials.
- No unnecessary error complexity.

Validate:

- Request body.
- Route parameters.
- Query parameters.
- File uploads.
- User permissions.
- Record ownership.

Configure CORS for the actual frontend origin.

---

# 16. ENVIRONMENT VARIABLES

Create:

```text
backend/.env
backend/.env.example
```

Required variable names:

```env
PORT=
NODE_ENV=

DATABASE_URL=

JWT_SECRET=
JWT_EXPIRES_IN=

CLIENT_URL=

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

ADMIN_NAME=
ADMIN_EMAIL=
ADMIN_INITIAL_PASSWORD=
```

Rules:

- Never hardcode credentials.
- Never commit `.env`.
- Include only safe placeholder values in `.env.example`.
- Add `.env` to `.gitignore`.
- Never expose backend environment variables to the frontend.
- Do not log passwords, JWTs or private licence URLs.

---

# 17. IMPLEMENTATION PHASES

Implement the backend in controlled phases.

Do not build everything in one unreviewed operation.

## PHASE 0 — Existing Project Inspection

Before coding:

1. Inspect the complete existing frontend.
2. Inspect actual folders and files.
3. Inspect frontend routes.
4. Inspect Customer, Driver and Admin pages.
5. Inspect current services.
6. Inspect mock data structures.
7. Inspect booking workflows.
8. Inspect vehicle data structures.
9. Inspect driver and licence workflows.
10. Identify all frontend data dependencies.

Deliverable:

A concise frontend-to-backend mapping report.

Do not modify frontend files.

## PHASE 1 — Backend Foundation

Create:

- Backend folder structure.
- package.json.
- Express app.js.
- Express server.js.
- Prisma configuration.
- MySQL connection.
- Cloudinary configuration.
- Environment example.
- Error middleware.
- Basic route setup.
- Prisma seed.js.

Acceptance criteria:

- Backend starts successfully.
- MySQL connection works.
- Prisma Client generates successfully.
- Cloudinary configuration loads using environment variables.
- Seed process is safe to run repeatedly.
- Frontend remains unchanged.

## PHASE 2 — Database Schema and Authentication

Implement:

- Eight database tables.
- Prisma relations.
- Enums.
- Unique constraints.
- Indexes.
- Initial migrations.
- Customer registration.
- Login.
- JWT authentication.
- Role authorization.
- Current user API.
- Profile APIs.

Acceptance criteria:

- Database migration succeeds on a clean development database.
- Passwords are hashed.
- Authentication works.
- Role permissions work.
- Users cannot access another user's private data.

## PHASE 3 — Locations and Vehicles

Implement:

- Location APIs.
- Public vehicle listing.
- Vehicle details.
- Admin vehicle creation.
- Admin vehicle editing.
- Vehicle activation/deactivation.
- Vehicle image upload.
- Cloudinary integration.
- Vehicle image replacement.
- Vehicle image deletion.
- Vehicle gallery ordering.

Acceptance criteria:

- Only active vehicles appear publicly.
- Admin can manage vehicles.
- Images upload successfully to Cloudinary.
- Image references are stored correctly in MySQL.
- No Base64 image storage.

## PHASE 4 — Bookings and Payments

Implement:

- Customer booking creation.
- Customer booking listing.
- Booking details.
- Admin booking management.
- Booking status validation.
- Weekly pricing.
- Vehicle availability validation.
- Date modification.
- Cancellation.
- Demo payment records.
- Payment history.
- Confirmed refund rules.

Acceptance criteria:

- Customer ownership is enforced.
- Booking dates are validated.
- Overlapping vehicle bookings are prevented.
- Status transitions are validated.
- Pricing is calculated on the server.
- Payment records are consistent.

## PHASE 5 — Drivers and Assignments

Implement:

- Driver profile management.
- Driver creation by Admin.
- Licence submission.
- Licence document upload.
- Licence verification.
- Driver availability.
- Eligible driver listing.
- Driver assignment.
- Assigned rental listing.
- Driver rental history.

Acceptance criteria:

- Driver licence access is protected.
- Licence verification works.
- Expired licences cannot qualify for assignment.
- Driver eligibility is validated on the server.
- Overlapping driver assignments are prevented.
- Admin can assign eligible drivers.

## PHASE 6 — Backend Verification and Handoff

Perform:

- API endpoint testing.
- Authentication testing.
- Role permission testing.
- Booking conflict testing.
- Driver assignment testing.
- Cloudinary upload testing.
- Database relationship testing.
- Error handling testing.
- Environment configuration verification.

Deliverables:

- Working backend.
- API documentation.
- Setup instructions.
- Database migration instructions.
- Seed instructions.
- Test report.
- Known limitations report.

Frontend API integration is a separate phase and must be approved independently.

---

# 18. REQUIRED DOCUMENTATION

Claude must create and maintain concise backend documentation.

Recommended files:

```text
backend/
│
├── README.md
│
└── docs/
    ├── API_DOCUMENTATION.md
    ├── DATABASE_STRUCTURE.md
    ├── ENVIRONMENT_SETUP.md
    └── IMPLEMENTATION_STATUS.md
```

Documentation must explain:

- Backend setup.
- MySQL configuration.
- Prisma commands.
- Database structure.
- Seed process.
- Cloudinary setup.
- API endpoints.
- Authentication and permissions.
- How to start the server.
- What has been implemented.
- What remains pending.

Do not create unnecessary documentation files.

---

# 19. CLAUDE IMPLEMENTATION RULES

These instructions must be followed throughout development.

## Before making changes

1. Inspect Git status.
2. Identify the current branch.
3. Preserve uncommitted changes.
4. Inspect the existing project structure.
5. Read this complete specification.
6. Audit the actual frontend requirements.
7. Identify conflicts or missing business decisions.

## During implementation

1. Follow the approved backend folder structure.
2. Use JavaScript.
3. Use Express.js.
4. Use Prisma ORM.
5. Use MySQL.
6. Use Cloudinary for vehicle images.
7. Create seed.js from the beginning.
8. Keep the implementation limited to required frontend functionality.
9. Use controllers for request/response handling.
10. Use services for business logic and database operations.
11. Use middleware for authentication, authorization, uploads and errors.
12. Use database transactions where required.
13. Write maintainable, understandable code.
14. Test each phase before moving to the next.

## Strictly prohibited

- Do not modify existing frontend files during backend phases.
- Do not redesign existing UI.
- Do not add unnecessary database tables.
- Do not add unnecessary API endpoints.
- Do not add new user roles.
- Do not add unapproved business features.
- Do not introduce unnecessary packages.
- Do not delete existing project data.
- Do not run destructive database commands against production.
- Do not hardcode secrets.
- Do not commit or push code unless explicitly instructed.

## After each phase

Provide a report containing:

1. Phase completed.
2. Files created.
3. Files modified.
4. Database changes.
5. APIs implemented.
6. Commands executed.
7. Tests performed.
8. Test results.
9. Known issues.
10. Remaining tasks.

Do not mark a feature complete without verification.

If a business decision is unclear, ask before implementing the affected logic.

---

# 20. FINAL IMPLEMENTATION OBJECTIVE

Build a small, secure, maintainable and properly structured backend for the existing CrownDrive Car Rental frontend.

The final backend must use:

- Node.js
- Express.js
- JavaScript
- Prisma ORM
- MySQL
- JWT
- bcrypt
- Cloudinary
- Multer

The backend must follow the approved folder structure:

- Components
- Routes
- Controllers
- Services
- Middleware
- Config
- Prisma

The initial database must contain only the eight approved application tables.

Prisma migrations and seed.js must be configured from the beginning.

Cloudinary must handle vehicle image storage.

All three existing roles must be supported:

- Customer
- Driver
- Admin

The existing frontend functionality must be preserved.

**MOST IMPORTANT:**

Do not turn this into a larger rental management platform.

Do not add features simply because they are common in other car rental systems.

Implement only what CrownDrive currently requires.

Keep the codebase simple, limited, secure, understandable and easy to maintain.

The existing frontend is the source of truth for the required product functionality. This document defines the backend implementation boundary.
