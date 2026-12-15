import { Router } from 'express';
import * as booking from '../controllers/booking.controller.js';
import * as assignment from '../controllers/assignment.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';

const customerOnly = [requireAuth, requireRole('CUSTOMER')];

export const bookingRouter = Router();
bookingRouter.use(customerOnly);
bookingRouter.post('/', booking.create);
bookingRouter.get('/:id', booking.getMine);
bookingRouter.patch('/:id/dates', booking.updateDates);
bookingRouter.post('/:id/cancel', booking.cancel);
bookingRouter.post('/:id/payment', booking.pay);

export const myBookingRouter = Router();
myBookingRouter.get('/', customerOnly, booking.listMine);

export const adminBookingRouter = Router();
adminBookingRouter.use(requireAuth, requireRole('ADMIN'));
adminBookingRouter.get('/', booking.listAll);
adminBookingRouter.get('/:id', booking.getAny);
adminBookingRouter.patch('/:id/status', booking.updateStatus);
adminBookingRouter.get('/:id/eligible-drivers', assignment.eligibleDrivers);
adminBookingRouter.put('/:id/driver', assignment.assign);
adminBookingRouter.delete('/:id/driver', assignment.unassign);
