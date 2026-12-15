import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { ApiError } from '../components/ApiError.js';
import { getProfile, patchPassword, patchProfile } from '../controllers/user.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

// 5 refused password changes per IP in 15 minutes, so a password cannot be guessed here
const passwordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (req, res, next) =>
    next(new ApiError(429, 'Too many attempts. Try again in 15 minutes.')),
});

// The signed-in user's own profile. There is no id parameter to tamper with.
export const userRouter = Router();

userRouter.get('/', requireAuth, getProfile);
userRouter.patch('/', requireAuth, patchProfile);
userRouter.patch('/password', requireAuth, passwordLimiter, patchPassword);
