import { ApiError } from '../components/ApiError.js';
import { sendSuccess } from '../components/ApiResponse.js';
import * as validate from '../components/validators.js';
import { AVAILABILITY, VERIFICATION_STATUSES } from '../components/driverOptions.js';
import * as drivers from '../services/driver.service.js';

// The outcomes an admin can choose; the other two are set by the system
const DECISIONS = {
  VERIFIED: VERIFICATION_STATUSES.VERIFIED,
  REJECTED: VERIFICATION_STATUSES.REJECTED,
  RESUBMISSION_REQUIRED: VERIFICATION_STATUSES.RESUBMISSION_REQUIRED,
};

const driverId = (req) => validate.integer(req.params.id, 'Id');
const present = (value) => value !== undefined && value !== '' && value !== 'All';
const availability = (value) => validate.option(value, 'Availability', AVAILABILITY);
const name = (value) => validate.text(value, 'Name', { max: 100 });

function phone(value) {
  const clean = validate.phone(value);
  if (!clean) throw new ApiError(400, 'Phone is required');
  return clean;
}

// Responses with signed document links must not be stored by the browser or a proxy
function sendPrivate(res, driver, options) {
  res.set('Cache-Control', 'no-store');
  sendSuccess(res, { driver }, options);
}

export async function list(req, res) {
  const { search, verificationStatus, availability: available } = req.query;
  const filters = {};
  if (present(search)) filters.search = validate.text(search, 'Search', { max: 100 });
  if (present(verificationStatus)) {
    filters.verificationStatus = validate.option(
      verificationStatus,
      'Verification status',
      VERIFICATION_STATUSES
    );
  }
  if (present(available)) filters.availability = availability(available);
  sendSuccess(res, { drivers: await drivers.listDrivers(filters) });
}

export async function get(req, res) {
  sendPrivate(res, await drivers.getDriver(driverId(req)));
}

export async function create(req, res) {
  const body = validate.jsonBody(req);
  const driver = await drivers.createDriver({
    name: name(body.name),
    email: validate.email(body.email),
    phone: phone(body.phone),
    password: validate.newPassword(body.password),
  });
  sendSuccess(res, { driver }, { status: 201, message: 'Driver created' });
}

export async function update(req, res) {
  const id = driverId(req);
  const body = validate.jsonBody(req);
  const cleaners = {
    name,
    email: validate.email,
    phone,
    availability,
    password: validate.newPassword,
  };
  const data = {};
  for (const [field, clean] of Object.entries(cleaners)) {
    if (body[field] !== undefined) data[field] = clean(body[field]);
  }
  if (!Object.keys(data).length) throw new ApiError(400, 'No driver fields provided');
  sendSuccess(res, { driver: await drivers.updateDriver(id, data) }, { message: 'Driver updated' });
}

export async function verify(req, res) {
  const id = driverId(req);
  const body = validate.jsonBody(req);
  const status = validate.option(body.status, 'Status', DECISIONS);
  const reviewed = validate.text(body.licenceVersion, 'licenceVersion', { max: 64 });
  const notes =
    body.notes === undefined
      ? undefined
      : validate.text(body.notes, 'Notes', { max: 2000, required: false, multiline: true });
  const driver = await drivers.setVerification(id, status, reviewed, notes);
  sendPrivate(res, driver, { message: 'Verification updated' });
}

export async function getOwn(req, res) {
  sendPrivate(res, await drivers.getOwnProfile(req.user.id));
}

export async function setAvailability(req, res) {
  const value = availability(validate.jsonBody(req).availability);
  const driver = await drivers.setAvailability(req.user.id, value);
  sendPrivate(res, driver, { message: 'Availability updated' });
}

export async function submitLicence(req, res) {
  const body = validate.jsonBody(req);
  const driver = await drivers.submitLicence(
    req.user.id,
    {
      licenceNumber: validate.text(body.licenceNumber, 'Licence number', { max: 50 }),
      expiryDate: validate.isoDate(body.expiryDate, 'Expiry date'),
    },
    req.files
  );
  sendPrivate(res, driver, { message: 'Licence submitted for review' });
}

export async function assignments(req, res) {
  sendSuccess(res, { bookings: await drivers.listAssignments(req.user.id) });
}

export async function history(req, res) {
  sendSuccess(res, { bookings: await drivers.listHistory(req.user.id) });
}
