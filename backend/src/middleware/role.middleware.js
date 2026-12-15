import { ApiError } from '../components/ApiError.js';

// Use after requireAuth, for example: requireRole('ADMIN')
export const requireRole =
  (...roles) =>
  (req, res, next) => {
    if (!req.user) return next(new ApiError(401, 'Authentication required'));
    if (!roles.includes(req.user.role)) return next(new ApiError(403, 'Access denied'));
    return next();
  };
