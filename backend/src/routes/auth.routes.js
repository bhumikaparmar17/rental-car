import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { ApiError } from '../components/ApiError.js';
import { currentUser, login, logout, register } from '../controllers/auth.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { testLoginRouter } from './testLogin.routes.js';

// 5 failed logins per IP in 15 minutes. Only wrong credentials (401) are counted.
// Counts are kept in memory and reset when the server restarts.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  requestWasSuccessful: (req, res) => res.statusCode !== 401,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (req, res, next) =>
    next(new ApiError(429, 'Too many failed login attempts. Try again in 15 minutes.')),
});

// 10 sign-up attempts per IP in 15 minutes
const registerLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (req, res, next) =>
    next(new ApiError(429, 'Too many sign-up attempts. Try again in 15 minutes.')),
});

export const authRouter = Router();

authRouter.post('/register', registerLimiter, register);
authRouter.post('/login', loginLimiter, login);
authRouter.post('/logout', requireAuth, logout);
authRouter.get('/me', requireAuth, currentUser);
// Demo login button; answers 404 unless ENABLE_DEMO_LOGIN=true in development
authRouter.use('/test-login', testLoginRouter);
