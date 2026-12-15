import { Router } from 'express';
import * as driver from '../controllers/driver.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';
import { licenceUpload } from '../middleware/upload.middleware.js';

export const adminDriverRouter = Router();
adminDriverRouter.use(requireAuth, requireRole('ADMIN'));
adminDriverRouter.get('/', driver.list);
adminDriverRouter.post('/', driver.create);
adminDriverRouter.get('/:id', driver.get);
adminDriverRouter.patch('/:id', driver.update);
adminDriverRouter.patch('/:id/verification', driver.verify);

// The signed-in driver's own records. Authorization runs before any upload is read.
export const driverRouter = Router();
driverRouter.use(requireAuth, requireRole('DRIVER'));
driverRouter.get('/profile', driver.getOwn);
driverRouter.put('/licence', licenceUpload, driver.submitLicence);
driverRouter.patch('/availability', driver.setAvailability);
driverRouter.get('/assignments', driver.assignments);
driverRouter.get('/history', driver.history);
