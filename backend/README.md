# CrownDrive backend

Express 5 API with Prisma, MySQL, JWT in an httpOnly cookie, and Cloudinary for images.
Needs Node 22.9 or newer.

## Setup

```bash
npm install
cp .env.example .env      # then fill in the values below
npm run prisma:generate
npm run db:deploy         # creates the tables in an empty database
npm run db:seed           # pickup locations and the first admin
npm run dev               # http://localhost:5000
```

The frontend (`../car-rental-frontend`) needs `VITE_API_BASE_URL=http://localhost:5000/api/v1`.

If `db:deploy` stops with `P3005` (the tables already exist but Prisma has no migration
history), first check that the tables match `prisma/schema.prisma`, then record the migration
as applied: `npx prisma migrate resolve --applied 20261214000000_init`.

## Environment variables

| Name | Purpose |
|---|---|
| `PORT`, `NODE_ENV` | Server port; `development` allows the cookie over plain http |
| `DATABASE_URL` | MySQL connection |
| `JWT_SECRET`, `JWT_EXPIRES_IN` | Session token; the secret needs 32 or more characters |
| `CLIENT_URL` | The one frontend origin allowed by CORS |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Image uploads. Without all three, uploads answer `503` |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_INITIAL_PASSWORD` | Used only by `db:seed` |
| `ENABLE_DEMO_LOGIN`, `DEMO_*_PASSWORD` | Demo login button, development only (`npm run db:seed:test`) |

Restart the server after changing `.env`. Never commit it.

## API

All paths start with `/api/v1`. Responses are `{ success, message?, data }`, or
`{ success: false, message }` on failure.

| Who | Method and path |
|---|---|
| Anyone | `POST /auth/register`, `POST /auth/login` |
| Anyone | `GET /vehicles`, `GET /vehicles/types` (usual types plus the ones in use; the vehicle type is free text), `GET /vehicles/:id`, `GET /locations` |
| Signed in | `POST /auth/logout`, `GET /auth/me`, `GET /me`, `PATCH /me`, `PATCH /me/password` |
| Customer | `POST /bookings`, `GET /bookings/:id`, `PATCH /bookings/:id/dates`, `POST /bookings/:id/cancel`, `POST /bookings/:id/payment` |
| Customer | `GET /me/bookings`, `GET /me/payments` |
| Driver | `GET /driver/profile`, `PUT /driver/licence`, `PATCH /driver/availability` |
| Driver | `GET /driver/assignments`, `GET /driver/history` |
| Admin | `GET, POST /admin/vehicles`, `PATCH, DELETE /admin/vehicles/:id`, `POST /admin/vehicles/:id/images`, `DELETE /admin/vehicles/:id/images/:imageId`, `PATCH /admin/vehicles/:id/images/order` |
| Admin | `GET /admin/bookings`, `GET /admin/bookings/:id`, `PATCH /admin/bookings/:id/status` |
| Admin | `GET /admin/bookings/:id/eligible-drivers`, `PUT, DELETE /admin/bookings/:id/driver` |
| Admin | `GET, POST /admin/drivers`, `GET, PATCH /admin/drivers/:id`, `PATCH /admin/drivers/:id/verification` |
| Admin | `GET /admin/payments`, `PATCH /admin/payments/:id` |
| Admin | `POST /admin/locations`, `PATCH, DELETE /admin/locations/:id` |

A vehicle holds up to 8 images; the first one is the main image. Login and password change allow
5 refused attempts, and sign-up 10 attempts, per IP in 15 minutes.

## Not built

Recovering a forgotten password (it needs an email service; an admin can reset a driver's).
Payments are a demo: no real gateway is used.
