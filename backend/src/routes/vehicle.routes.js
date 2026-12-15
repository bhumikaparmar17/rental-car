import { Router } from 'express';
import * as vehicle from '../controllers/vehicle.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';
import { vehicleImageUpload } from '../middleware/upload.middleware.js';

export const vehicleRouter = Router();
vehicleRouter.get('/', vehicle.listPublic);
vehicleRouter.get('/types', vehicle.listTypes);
vehicleRouter.get('/:id', vehicle.getPublic);

// Authorization runs before any upload is read.
export const adminVehicleRouter = Router();
adminVehicleRouter.use(requireAuth, requireRole('ADMIN'));
adminVehicleRouter.get('/', vehicle.listAll);
adminVehicleRouter.post('/', vehicle.create);
adminVehicleRouter.patch('/:id', vehicle.update);
adminVehicleRouter.delete('/:id', vehicle.remove);
adminVehicleRouter.post('/:id/images', vehicleImageUpload, vehicle.uploadImage);
adminVehicleRouter.patch('/:id/images/order', vehicle.reorderImages);
adminVehicleRouter.delete('/:id/images/:imageId', vehicle.deleteImage);
