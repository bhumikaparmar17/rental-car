import { ApiError } from '../components/ApiError.js';
import { sendSuccess } from '../components/ApiResponse.js';
import { clearAuthCookie, setAuthCookie } from '../components/authToken.js';
import * as validate from '../components/validators.js';
import { registerCustomer, verifyCredentials } from '../services/auth.service.js';

const ROLES = ['CUSTOMER', 'DRIVER', 'ADMIN'];

export async function register(req, res) {
  const body = validate.jsonBody(req);
  const user = await registerCustomer({
    name: validate.text(body.name, 'Name', { max: 100 }),
    email: validate.email(body.email),
    password: validate.newPassword(body.password),
  });
  setAuthCookie(res, user.id);
  sendSuccess(res, { user }, { status: 201, message: 'Account created' });
}

export async function login(req, res) {
  const body = validate.jsonBody(req);
  const email = validate.email(body.email);
  if (typeof body.password !== 'string' || !body.password) {
    throw new ApiError(400, 'Password is required');
  }
  if (body.role !== undefined && !ROLES.includes(body.role)) {
    throw new ApiError(400, `Role must be one of ${ROLES.join(', ')}`);
  }

  const user = await verifyCredentials({ email, password: body.password, expectedRole: body.role });
  setAuthCookie(res, user.id);
  sendSuccess(res, { user }, { message: 'Signed in' });
}

export function logout(req, res) {
  clearAuthCookie(res);
  sendSuccess(res, null, { message: 'Signed out' });
}

export function currentUser(req, res) {
  sendSuccess(res, { user: req.user });
}
