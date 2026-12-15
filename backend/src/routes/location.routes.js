import { Router } from 'express';
import { create, list, remove, update } from '../controllers/location.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';

export const locationRouter = Router();
locationRouter.get('/', list);

export const adminLocationRouter = Router();
adminLocationRouter.use(requireAuth, requireRole('ADMIN'));
adminLocationRouter.post('/', create);
adminLocationRouter.patch('/:id', update);
adminLocationRouter.delete('/:id', remove);
