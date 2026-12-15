// Small input checks. Each returns the cleaned value or throws a 400 ApiError.
import { ApiError } from './ApiError.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[0-9+()\-.\s]+$/;
const CONTROL_CHARACTERS = /[\u0000-\u001F\u007F]/;
// Same, but tabs and line breaks are allowed
const CONTROL_EXCEPT_LINE_BREAKS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/;
const MAX_INT = 2147483647;

export const PASSWORD_MIN_LENGTH = 8;
// bcrypt ignores everything after 72 bytes
export const PASSWORD_MAX_BYTES = 72;

export function jsonBody(req) {
  const { body } = req;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new ApiError(400, 'A JSON object body is required');
  }
  return body;
}

export function text(value, label, { max, required = true, multiline = false }) {
  const empty = value === undefined || value === null || (typeof value === 'string' && !value.trim());
  if (empty) {
    if (required) throw new ApiError(400, `${label} is required`);
    return null;
  }
  if (typeof value !== 'string') throw new ApiError(400, `${label} must be text`);

  const clean = value.trim();
  if (clean.length > max) throw new ApiError(400, `${label} must be at most ${max} characters`);
  const forbidden = multiline ? CONTROL_EXCEPT_LINE_BREAKS : CONTROL_CHARACTERS;
  if (forbidden.test(clean)) throw new ApiError(400, `${label} has invalid characters`);
  return clean;
}

export function integer(value, label, { min = 1, max = MAX_INT } = {}) {
  const number = typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : value;
  if (!Number.isInteger(number) || number < min || number > max) {
    throw new ApiError(400, `${label} must be a whole number from ${min} to ${max}`);
  }
  return number;
}

// A positive amount with at most two decimals, matching DECIMAL(10,2)
export function money(value, label) {
  const valid =
    (typeof value === 'number' || typeof value === 'string') &&
    /^\d{1,8}(\.\d{1,2})?$/.test(String(value)) &&
    Number(value) >= 1;
  if (!valid) throw new ApiError(400, `${label} must be at least 1 with up to two decimals`);
  return Number(value);
}

export function flag(value, label) {
  if (typeof value !== 'boolean') throw new ApiError(400, `${label} must be true or false`);
  return value;
}

// Accepts the label ("Executive Sedan") or the code ("EXECUTIVE_SEDAN"); returns the code.
export function option(value, label, options) {
  if (typeof value === 'string') {
    const code = value.trim().toUpperCase().replace(/\s+/g, '_');
    if (Object.hasOwn(options, code)) return code;
  }
  throw new ApiError(400, `${label} must be one of: ${Object.values(options).join(', ')}`);
}

// "YYYY-MM-DD" as a UTC date, the form Prisma expects for DATE columns
export function isoDate(value, label) {
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const date = new Date(`${value}T00:00:00.000Z`);
    // Rejects dates such as 2027-02-30, which would otherwise roll over
    if (!Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)) return date;
  }
  throw new ApiError(400, `${label} must be a date in YYYY-MM-DD format`);
}

// 24-hour "HH:mm"
export function time(value, label) {
  if (typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return value;
  throw new ApiError(400, `${label} must be a time in HH:mm format`);
}

export function email(value) {
  const clean = text(value, 'Email', { max: 191 }).toLowerCase();
  if (!EMAIL_PATTERN.test(clean)) throw new ApiError(400, 'Email is not valid');
  return clean;
}

export function phone(value) {
  const clean = text(value, 'Phone', { max: 30, required: false });
  if (clean && !PHONE_PATTERN.test(clean)) throw new ApiError(400, 'Phone is not valid');
  return clean;
}

// Passwords are never trimmed.
export function newPassword(value) {
  if (typeof value !== 'string' || value.length < PASSWORD_MIN_LENGTH) {
    throw new ApiError(400, `Password must be at least ${PASSWORD_MIN_LENGTH} characters`);
  }
  if (Buffer.byteLength(value) > PASSWORD_MAX_BYTES) {
    throw new ApiError(400, `Password must be at most ${PASSWORD_MAX_BYTES} bytes`);
  }
  return value;
}
