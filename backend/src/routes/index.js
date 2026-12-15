import { Router } from 'express';
import { authRouter } from './auth.routes.js';
import { userRouter } from './user.routes.js';
import { adminLocationRouter, locationRouter } from './location.routes.js';
import { adminVehicleRouter, vehicleRouter } from './vehicle.routes.js';

import { adminBookingRouter, bookingRouter, myBookingRouter } from './booking.routes.js';
import { adminPaymentRouter, myPaymentRouter } from './payment.routes.js';
import { adminDriverRouter, driverRouter } from './driver.routes.js';

// Mounted at /api/v1
export const apiRouter = Router();

apiRouter.use('/auth', authRouter);
apiRouter.use('/me/bookings', myBookingRouter);
apiRouter.use('/me/payments', myPaymentRouter);
apiRouter.use('/me', userRouter);
apiRouter.use('/bookings', bookingRouter);
apiRouter.use('/admin/bookings', adminBookingRouter);
apiRouter.use('/admin/payments', adminPaymentRouter);
apiRouter.use('/admin/drivers', adminDriverRouter);
apiRouter.use('/driver', driverRouter);
apiRouter.use('/locations', locationRouter);
apiRouter.use('/vehicles', vehicleRouter);
apiRouter.use('/admin/locations', adminLocationRouter);
apiRouter.use('/admin/vehicles', adminVehicleRouter);
