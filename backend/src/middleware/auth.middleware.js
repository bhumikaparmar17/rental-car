import { ApiError } from '../components/ApiError.js';
import { AUTH_COOKIE, readUserId } from '../components/authToken.js';
import { findPublicUser } from '../services/user.service.js';

// The user and role are read from the database on every request, not from the token.
export async function requireAuth(req, res, next) {
  const userId = readUserId(req.cookies?.[AUTH_COOKIE]);
  const user = userId ? await findPublicUser(userId) : null;
  if (!user) throw new ApiError(401, 'Authentication required');
  req.user = user;
  next();
}
