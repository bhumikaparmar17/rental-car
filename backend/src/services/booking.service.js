import { prisma } from '../config/db.js';
import { ApiError } from '../components/ApiError.js';
import { BOOKING_STATUSES, PAYMENT_STATUSES, RELEASED_STATUSES } from '../components/bookingOptions.js';
import { AVAILABILITY, VERIFICATION_STATUSES } from '../components/driverOptions.js';
import { generateReference } from '../components/generateReference.js';
import { today } from '../components/today.js';
import { CANDIDATE_SELECT, ineligibleReason, lockDriver } from './eligibility.service.js';
import { INCLUDE as VEHICLE_INCLUDE, toResponse as toVehicleResponse } from './vehicle.service.js';

const INCLUDE = {
  vehicle: { include: VEHICLE_INCLUDE },
  pickupLocation: { select: { name: true } },
  returnLocation: { select: { name: true } },
  payment: { select: { status: true } },
  driver: {
    select: {
      id: true,
      availability: true,
      verificationStatus: true,
      user: { select: { name: true, phone: true, role: true } },
      licence: { select: { licenceNumber: true, expiryDate: true } },
    },
  },
};
const NEWEST_FIRST = { id: 'desc' };

// Admin status changes. Completed and Cancelled are final.
const TRANSITIONS = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['ACTIVE', 'CANCELLED'],
  ACTIVE: ['COMPLETED'],
  COMPLETED: [],
  CANCELLED: [],
};
const CUSTOMER_EDITABLE = ['PENDING', 'CONFIRMED'];

const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_AMOUNT = 99999999.99; // DECIMAL(10,2)

const day = (date) => date.toISOString().slice(0, 10);
const notFound = () => new ApiError(404, 'Booking not found');

// Started weeks are charged in full, with a minimum of one week.
export function quote(pickupDate, returnDate, weeklyRate) {
  const days = Math.max(1, Math.round((returnDate - pickupDate) / DAY_MS));
  const weeks = Math.ceil(days / 7);
  const totalAmount = (Math.round(Number(weeklyRate) * 100) * weeks) / 100;
  if (totalAmount > MAX_AMOUNT) throw new ApiError(400, 'The rental period is too long');
  return { weeks, totalAmount };
}

function assertPeriod({ pickupDate, returnDate, pickupTime, returnTime }) {
  if (returnDate < pickupDate) {
    throw new ApiError(400, 'Return date must be on or after the pickup date');
  }
  if (day(returnDate) === day(pickupDate) && returnTime <= pickupTime) {
    throw new ApiError(400, 'Return time must be after the pickup time on the same day');
  }
}

const isLockFailure = (error) =>
  ['P2028', 'P2034'].includes(error.code) ||
  (error.code === 'P2010' && ['1205', '1213'].includes(String(error.meta?.code)));

// Every booking or payment change for a vehicle runs one at a time, behind a lock on
// its row. READ COMMITTED makes the reads after the lock see what the previous holder
// committed; MySQL's default isolation could return an older snapshot.
export async function withVehicleLock(vehicleId, work) {
  try {
    return await prisma.$transaction(
      async (tx) => {
        const rows = await tx.$queryRaw`SELECT id FROM vehicle WHERE id = ${vehicleId} FOR UPDATE`;
        if (!rows.length) throw new ApiError(404, 'Vehicle not found');
        return work(tx);
      },
      { isolationLevel: 'ReadCommitted' }
    );
  } catch (error) {
    if (isLockFailure(error)) {
      throw new ApiError(409, 'Another request is updating this. Please try again.');
    }
    throw error;
  }
}

// Both end dates are inclusive: a car is not handed over on the day it comes back.
async function assertVehicleFree(tx, vehicleId, pickupDate, returnDate, excludeBookingId) {
  const clash = await tx.booking.findFirst({
    where: {
      vehicleId,
      status: { notIn: RELEASED_STATUSES },
      pickupDate: { lte: returnDate },
      returnDate: { gte: pickupDate },
      ...(excludeBookingId && { id: { not: excludeBookingId } }),
    },
    select: { id: true },
  });
  if (clash) throw new ApiError(409, 'This vehicle is already booked for overlapping dates');
}

// Customers get the driver's name and phone only. Licence details are for the admin.
function driverSummary(driver, forAdmin) {
  if (!driver) return null;
  const contact = { name: driver.user.name, phone: driver.user.phone };
  if (!forAdmin) {
    // A driver whose licence was rejected is not to be contacted. Pending Review
    // (for example a renewal) does not hide the number.
    return driver.verificationStatus === 'REJECTED' ? { ...contact, phone: null } : contact;
  }
  return {
    id: driver.id,
    ...contact,
    licenceNumber: driver.licence?.licenceNumber ?? '',
    verificationStatus: VERIFICATION_STATUSES[driver.verificationStatus],
    availability: AVAILABILITY[driver.availability],
  };
}

export function toResponse(booking, forAdmin = false) {
  const vehicle = toVehicleResponse(booking.vehicle);
  return {
    assignedDriver: driverSummary(booking.driver, forAdmin),
    ...(forAdmin && { assignedDriverId: booking.driverId ?? null }),
    id: booking.id,
    reference: booking.reference,
    customerId: booking.customerId,
    customerName: booking.contactName,
    customerEmail: booking.contactEmail,
    customerPhone: booking.contactPhone,
    vehicleId: booking.vehicleId,
    vehicle,
    pickupLocationId: booking.pickupLocationId,
    pickupLocation: booking.pickupLocation.name,
    returnLocationId: booking.returnLocationId,
    returnLocation: booking.returnLocation.name,
    pickupDate: day(booking.pickupDate),
    pickupTime: booking.pickupTime,
    returnDate: day(booking.returnDate),
    returnTime: booking.returnTime,
    weeks: booking.weeks,
    weeklyRate: Number(booking.weeklyRate),
    totalAmount: Number(booking.totalAmount),
    status: BOOKING_STATUSES[booking.status],
    paymentStatus: booking.payment ? PAYMENT_STATUSES[booking.payment.status] : null,
    createdAt: day(booking.createdAt),
  };
}

export const read = (client, id) => client.booking.findUnique({ where: { id }, include: INCLUDE });

// The admin view also says why the assigned driver is no longer eligible, if so.
// Finished bookings need no warning.
export async function toAdminResponse(client, booking) {
  const open = booking.driver && !RELEASED_STATUSES.includes(booking.status);
  return {
    ...toResponse(booking, true),
    driverWarning: open ? await ineligibleReason(client, booking.driver, booking) : null,
  };
}

export async function createBooking(customerId, input) {
  const { paymentMethod, paymentSucceeded, ...details } = input;
  const { vehicleId, pickupDate, returnDate, pickupLocationId, returnLocationId } = details;

  assertPeriod(details);
  if (pickupDate < today()) throw new ApiError(400, 'Pickup date cannot be in the past');

  return withVehicleLock(vehicleId, async (tx) => {
    const vehicle = await tx.vehicle.findUnique({
      where: { id: vehicleId },
      select: { active: true, weeklyRate: true },
    });
    if (!vehicle.active) throw new ApiError(409, 'This vehicle is not available for booking');

    for (const id of [pickupLocationId, returnLocationId]) {
      const location = await tx.location.findUnique({ where: { id }, select: { id: true } });
      if (!location) throw new ApiError(400, 'Location not found');
    }
    await assertVehicleFree(tx, vehicleId, pickupDate, returnDate);

    const price = quote(pickupDate, returnDate, vehicle.weeklyRate);
    const booking = await tx.booking.create({
      data: {
        ...details,
        ...price,
        reference: generateReference(),
        customerId,
        weeklyRate: vehicle.weeklyRate,
        status: 'PENDING',
        payment: {
          create: {
            amount: price.totalAmount,
            method: paymentMethod,
            status: paymentSucceeded ? 'PAID' : 'FAILED',
            paymentDate: today(),
          },
        },
      },
      include: INCLUDE,
    });
    return toResponse(booking);
  });
}

export async function listCustomerBookings(customerId) {
  const bookings = await prisma.booking.findMany({
    where: { customerId },
    include: INCLUDE,
    orderBy: NEWEST_FIRST,
  });
  // Not .map(toResponse): the array index would be taken as forAdmin
  return bookings.map((booking) => toResponse(booking));
}

// Another customer's booking is reported as missing, not as forbidden.
export async function getCustomerBooking(customerId, id) {
  const booking = await prisma.booking.findFirst({ where: { id, customerId }, include: INCLUDE });
  if (!booking) throw notFound();
  return toResponse(booking);
}

export async function listBookings({ search, status }) {
  const where = {};
  if (status) where.status = status;
  if (search) {
    where.OR = [
      { reference: { contains: search } },
      { contactName: { contains: search } },
      { vehicle: { name: { contains: search } } },
    ];
  }
  const bookings = await prisma.booking.findMany({ where, include: INCLUDE, orderBy: NEWEST_FIRST });
  return Promise.all(bookings.map((booking) => toAdminResponse(prisma, booking)));
}

export async function getBooking(id) {
  const booking = await read(prisma, id);
  if (!booking) throw notFound();
  return toAdminResponse(prisma, booking);
}

async function findVehicleId(where) {
  const booking = await prisma.booking.findFirst({ where, select: { vehicleId: true } });
  if (!booking) throw notFound();
  return booking.vehicleId;
}

// Cancelling refunds a paid demo payment. Records are never deleted.
async function setStatus(tx, id, status, forAdmin) {
  await tx.booking.update({ where: { id }, data: { status } });
  if (status === 'CANCELLED') {
    await tx.payment.updateMany({
      where: { bookingId: id, status: 'PAID' },
      data: { status: 'REFUNDED' },
    });
  }
  const booking = await read(tx, id);
  return forAdmin ? toAdminResponse(tx, booking) : toResponse(booking);
}

// A rental cannot start with a driver who is no longer eligible. The driver lock
// keeps availability and verification from changing while this is decided.
async function assertDriverCanStart(tx, booking) {
  if (!booking.driverId) return;
  await lockDriver(tx, booking.driverId);
  const driver = await tx.driverProfile.findUnique({
    where: { id: booking.driverId },
    select: CANDIDATE_SELECT,
  });
  const reason = await ineligibleReason(tx, driver, booking);
  if (reason) {
    throw new ApiError(
      409,
      `This booking cannot be made Active: the assigned driver is not eligible (${reason}). Replace or remove the driver first.`
    );
  }
}

export async function updateStatus(id, status) {
  const vehicleId = await findVehicleId({ id });
  return withVehicleLock(vehicleId, async (tx) => {
    const current = await tx.booking.findUnique({
      where: { id },
      select: { id: true, status: true, driverId: true, pickupDate: true, returnDate: true },
    });
    if (!TRANSITIONS[current.status].includes(status)) {
      throw new ApiError(
        409,
        `A ${BOOKING_STATUSES[current.status]} booking cannot be changed to ${BOOKING_STATUSES[status]}`
      );
    }
    if (status === 'ACTIVE') await assertDriverCanStart(tx, current);
    return setStatus(tx, id, status, true);
  });
}

export async function cancelBooking(customerId, id) {
  const vehicleId = await findVehicleId({ id, customerId });
  return withVehicleLock(vehicleId, async (tx) => {
    const current = await tx.booking.findUnique({ where: { id }, select: { status: true } });
    if (!CUSTOMER_EDITABLE.includes(current.status)) {
      throw new ApiError(409, 'Only Pending or Confirmed bookings can be cancelled');
    }
    return setStatus(tx, id, 'CANCELLED');
  });
}

// A demo payment that failed or is still pending can be tried again
export async function payBooking(customerId, id, { paymentMethod, paymentSucceeded }) {
  const vehicleId = await findVehicleId({ id, customerId });
  return withVehicleLock(vehicleId, async (tx) => {
    const booking = await tx.booking.findUnique({
      where: { id },
      select: { status: true, totalAmount: true, payment: { select: { status: true } } },
    });
    if (!CUSTOMER_EDITABLE.includes(booking.status)) {
      throw new ApiError(409, 'Only Pending or Confirmed bookings can be paid');
    }
    if (!['FAILED', 'PENDING'].includes(booking.payment?.status)) {
      throw new ApiError(409, 'This booking has no payment waiting');
    }
    await tx.payment.update({
      where: { bookingId: id },
      data: {
        method: paymentMethod,
        status: paymentSucceeded ? 'PAID' : 'FAILED',
        amount: booking.totalAmount,
        paymentDate: today(),
      },
    });
    return toResponse(await read(tx, id));
  });
}

export async function updateDates(customerId, id, { pickupDate, returnDate }) {
  const vehicleId = await findVehicleId({ id, customerId });
  return withVehicleLock(vehicleId, async (tx) => {
    const booking = await tx.booking.findUnique({
      where: { id },
      include: { payment: { select: { status: true } }, vehicle: { select: { active: true } } },
    });
    if (!CUSTOMER_EDITABLE.includes(booking.status)) {
      throw new ApiError(409, 'Only Pending or Confirmed bookings can be edited');
    }
    if (!booking.vehicle.active) {
      throw new ApiError(409, 'This vehicle is not available for new dates');
    }

    assertPeriod({ ...booking, pickupDate, returnDate });
    // A pickup date that has already passed may stay as it is, but cannot be chosen.
    const pickupChanged = day(pickupDate) !== day(booking.pickupDate);
    if ((pickupChanged && pickupDate < today()) || returnDate < today()) {
      throw new ApiError(400, 'New dates cannot be in the past');
    }
    await assertVehicleFree(tx, vehicleId, pickupDate, returnDate, id);

    // The weekly rate agreed at booking time still applies.
    const price = quote(pickupDate, returnDate, booking.weeklyRate);
    if (price.totalAmount !== Number(booking.totalAmount) && booking.payment) {
      if (['PAID', 'REFUNDED'].includes(booking.payment.status)) {
        throw new ApiError(409, 'These dates change the price of a paid booking and cannot be saved');
      }
      await tx.payment.update({ where: { bookingId: id }, data: { amount: price.totalAmount } });
    }

    // A driver stays only if still eligible for the new dates.
    let removeDriver = false;
    const datesChanged = pickupChanged || day(returnDate) !== day(booking.returnDate);
    if (booking.driverId && datesChanged) {
      await lockDriver(tx, booking.driverId);
      const driver = await tx.driverProfile.findUnique({
        where: { id: booking.driverId },
        select: CANDIDATE_SELECT,
      });
      removeDriver = Boolean(await ineligibleReason(tx, driver, { id, pickupDate, returnDate }));
    }

    await tx.booking.update({
      where: { id },
      data: { pickupDate, returnDate, ...price, ...(removeDriver && { driverId: null }) },
    });
    return toResponse(await read(tx, id));
  });
}
