import { ApiError } from '../components/ApiError.js';
import { sendSuccess } from '../components/ApiResponse.js';
import * as validate from '../components/validators.js';
import { changePassword, updateProfile } from '../services/user.service.js';

// Same fields as each panel's profile form. Role is never editable.
const EDITABLE_FIELDS = {
  CUSTOMER: ['name', 'email', 'phone', 'address'],
  DRIVER: ['name', 'email', 'phone'],
  ADMIN: ['name', 'email'],
};

const CLEANERS = {
  name: (value) => validate.text(value, 'Name', { max: 100 }),
  email: (value) => validate.email(value),
  phone: (value) => validate.phone(value),
  address: (value) => validate.text(value, 'Address', { max: 255, required: false }),
};

export function getProfile(req, res) {
  sendSuccess(res, { user: req.user });
}

export async function patchPassword(req, res) {
  const { currentPassword, newPassword } = validate.jsonBody(req);
  if (typeof currentPassword !== 'string' || !currentPassword) {
    throw new ApiError(400, 'Current password is required');
  }
  await changePassword(req.user.id, currentPassword, validate.newPassword(newPassword));
  sendSuccess(res, null, { message: 'Password changed' });
}

export async function patchProfile(req, res) {
  const body = validate.jsonBody(req);
  const data = {};
  for (const field of EDITABLE_FIELDS[req.user.role]) {
    if (body[field] !== undefined) data[field] = CLEANERS[field](body[field]);
  }
  if (!Object.keys(data).length) throw new ApiError(400, 'No editable fields provided');

  const user = await updateProfile(req.user.id, data);
  sendSuccess(res, { user }, { message: 'Profile updated' });
}
