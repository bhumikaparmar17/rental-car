import { ApiError } from '../components/ApiError.js';
import { sendSuccess } from '../components/ApiResponse.js';
import * as validate from '../components/validators.js';
import { BOOKING_STATUSES, PAYMENT_METHODS } from '../components/bookingOptions.js';
import * as bookings from '../services/booking.service.js';

const DEFAULT_TIME = '09:00';
const bookingId = (req) => validate.integer(req.params.id, 'Id');
const present = (value) => value !== undefined && value !== '' && value !== 'All';

// The demo payment the customer chose
function paymentChoice(body) {
  if (!PAYMENT_METHODS.includes(body.paymentMethod)) {
    throw new ApiError(400, `Payment method must be one of: ${PAYMENT_METHODS.join(', ')}`);
  }
  if (!['success', 'failed'].includes(body.paymentOutcome)) {
    throw new ApiError(400, 'paymentOutcome must be success or failed');
  }
  return {
    paymentMethod: body.paymentMethod,
    paymentSucceeded: body.paymentOutcome === 'success',
  };
}

export async function pay(req, res) {
  const id = bookingId(req);
  const choice = paymentChoice(validate.jsonBody(req));
  const booking = await bookings.payBooking(req.user.id, id, choice);
  sendSuccess(res, { booking }, { message: 'Payment recorded' });
}

// Only these fields are read. Price, status, customer and driver come from the server.
export async function create(req, res) {
  const body = validate.jsonBody(req);
  const contactPhone = validate.phone(body.phone);
  if (!contactPhone) throw new ApiError(400, 'Phone is required');
  const payment = paymentChoice(body);

  const booking = await bookings.createBooking(req.user.id, {
    vehicleId: validate.integer(body.vehicleId, 'Vehicle'),
    pickupLocationId: validate.integer(body.pickupLocationId, 'Pickup location'),
    returnLocationId: validate.integer(body.returnLocationId, 'Return location'),
    pickupDate: validate.isoDate(body.pickupDate, 'Pickup date'),
    returnDate: validate.isoDate(body.returnDate, 'Return date'),
    pickupTime: validate.time(body.pickupTime ?? DEFAULT_TIME, 'Pickup time'),
    returnTime: validate.time(body.returnTime ?? DEFAULT_TIME, 'Return time'),
    contactName: validate.text(body.fullName, 'Full name', { max: 100 }),
    contactEmail: validate.email(body.email),
    contactPhone,
    ...payment,
  });
  sendSuccess(res, { booking }, { status: 201, message: 'Booking created' });
}

export async function listMine(req, res) {
  sendSuccess(res, { bookings: await bookings.listCustomerBookings(req.user.id) });
}

export async function getMine(req, res) {
  const booking = await bookings.getCustomerBooking(req.user.id, bookingId(req));
  sendSuccess(res, { booking });
}

export async function updateDates(req, res) {
  const id = bookingId(req);
  const body = validate.jsonBody(req);
  const booking = await bookings.updateDates(req.user.id, id, {
    pickupDate: validate.isoDate(body.pickupDate, 'Pickup date'),
    returnDate: validate.isoDate(body.returnDate, 'Return date'),
  });
  sendSuccess(res, { booking }, { message: 'Booking dates updated' });
}

export async function cancel(req, res) {
  const booking = await bookings.cancelBooking(req.user.id, bookingId(req));
  sendSuccess(res, { booking }, { message: 'Booking cancelled' });
}

export async function listAll(req, res) {
  const { search, status } = req.query;
  const filters = {};
  if (present(search)) filters.search = validate.text(search, 'Search', { max: 100 });
  if (present(status)) filters.status = validate.option(status, 'Status', BOOKING_STATUSES);
  sendSuccess(res, { bookings: await bookings.listBookings(filters) });
}

export async function getAny(req, res) {
  sendSuccess(res, { booking: await bookings.getBooking(bookingId(req)) });
}

export async function updateStatus(req, res) {
  const id = bookingId(req);
  const status = validate.option(validate.jsonBody(req).status, 'Status', BOOKING_STATUSES);
  const booking = await bookings.updateStatus(id, status);
  sendSuccess(res, { booking }, { message: 'Booking status updated' });
}
