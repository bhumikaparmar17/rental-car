// JWT stored in an httpOnly cookie.
import jwt from 'jsonwebtoken';

export const AUTH_COOKIE = 'crowndrive_token';
const ALGORITHM = 'HS256';

// Secure by default; plain HTTP is allowed only in development.
const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV !== 'development',
  sameSite: 'lax',
  path: '/',
});

export function setAuthCookie(res, userId) {
  const token = jwt.sign({}, process.env.JWT_SECRET, {
    algorithm: ALGORITHM,
    subject: String(userId),
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });
  // The cookie expires together with the token.
  const { exp } = jwt.decode(token);
  res.cookie(AUTH_COOKIE, token, { ...cookieOptions(), expires: new Date(exp * 1000) });
}

export function clearAuthCookie(res) {
  res.clearCookie(AUTH_COOKIE, cookieOptions());
}

// Returns the user id, or null when the token is missing, invalid or expired.
export function readUserId(token) {
  if (!token) return null;
  try {
    const { sub } = jwt.verify(token, process.env.JWT_SECRET, { algorithms: [ALGORITHM] });
    const id = Number(sub);
    return Number.isInteger(id) && id > 0 ? id : null;
  } catch {
    return null;
  }
}
