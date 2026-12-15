import { Router } from 'express';
import * as payment from '../controllers/payment.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';

export const myPaymentRouter = Router();
myPaymentRouter.get('/', requireAuth, requireRole('CUSTOMER'), payment.listMine);

export const adminPaymentRouter = Router();
adminPaymentRouter.use(requireAuth, requireRole('ADMIN'));
adminPaymentRouter.get('/', payment.listAll);
adminPaymentRouter.patch('/:id', payment.updateStatus);
