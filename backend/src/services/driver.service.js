import { createHash } from 'node:crypto';
import bcrypt from 'bcrypt';
import { prisma } from '../config/db.js';
import { ApiError } from '../components/ApiError.js';
import { BOOKING_STATUSES, RELEASED_STATUSES } from '../components/bookingOptions.js';
import { AVAILABILITY, VERIFICATION_STATUSES } from '../components/driverOptions.js';
import { today } from '../components/today.js';
import {
  deleteLicenceImage,
  licenceImageUrl,
  uploadLicenceImage,
} from './cloudinary.service.js';
import { lockDriver } from './eligibility.service.js';
import { INCLUDE as VEHICLE_INCLUDE, toResponse as toVehicleResponse } from './vehicle.service.js';

const BCRYPT_ROUNDS = 12;
const SIDES = ['front', 'back'];

const DRIVER_SELECT = {
  id: true,
  availability: true,
  verificationStatus: true,
  adminNotes: true,
  user: { select: { name: true, email: true, phone: true } },
  licence: {
    select: {
      licenceNumber: true,
      expiryDate: true,
      frontDocumentReference: true,
      backDocumentReference: true,
    },
  },
  // "Assigned" is derived from these, not stored
  bookings: { where: { status: { in: ['CONFIRMED', 'ACTIVE'] } }, select: { id: true }, take: 1 },
};

const day = (date) => date.toISOString().slice(0, 10);
const notFound = () => new ApiError(404, 'Driver not found');

// Identifies exactly what an admin looked at. Every upload gets a new document
// reference, so any change to the submission gives a different value.
const licenceVersion = (licence) =>
  createHash('sha256')
    .update(
      JSON.stringify([
        licence.licenceNumber,
        day(licence.expiryDate),
        licence.frontDocumentReference,
        licence.backDocumentReference,
      ])
    )
    .digest('hex');

function toResponse(driver, { forAdmin = false, withImages = false } = {}) {
  const { user, licence } = driver;
  const hasActiveAssignment = driver.bookings.length > 0;
  return {
    id: driver.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    availability: AVAILABILITY[driver.availability],
    effectiveAvailability: hasActiveAssignment ? 'Assigned' : AVAILABILITY[driver.availability],
    hasActiveAssignment,
    verificationStatus: VERIFICATION_STATUSES[driver.verificationStatus],
    licenceNumber: licence?.licenceNumber ?? '',
    licenceExpiry: licence ? day(licence.expiryDate) : '',
    hasLicenceFront: Boolean(licence?.frontDocumentReference),
    hasLicenceBack: Boolean(licence?.backDocumentReference),
    ...(withImages && {
      licenceFrontUrl: licenceImageUrl(licence?.frontDocumentReference),
      licenceBackUrl: licenceImageUrl(licence?.backDocumentReference),
    }),
    // The driver reads the note only while it explains why the licence was not accepted
    ...((forAdmin || ['REJECTED', 'RESUBMISSION_REQUIRED'].includes(driver.verificationStatus)) && {
      notes: driver.adminNotes ?? '',
    }),
    // Sent with the documents, and required back with the admin's decision
    ...(forAdmin && withImages && { licenceVersion: licence ? licenceVersion(licence) : null }),
  };
}

async function findDriver(where) {
  const driver = await prisma.driverProfile.findFirst({ where, select: DRIVER_SELECT });
  if (!driver) throw notFound();
  return driver;
}

const duplicateEmail = (error) =>
  error.code === 'P2002' ? new ApiError(409, 'An account with this email already exists') : error;

export async function listDrivers({ search, verificationStatus, availability }) {
  const where = { user: { role: 'DRIVER' } };
  if (verificationStatus) where.verificationStatus = verificationStatus;
  if (availability) where.availability = availability;
  if (search) {
    where.OR = [
      { user: { name: { contains: search } } },
      { user: { phone: { contains: search } } },
      { licence: { licenceNumber: { contains: search } } },
    ];
  }
  const drivers = await prisma.driverProfile.findMany({
    where,
    select: DRIVER_SELECT,
    orderBy: { id: 'desc' },
  });
  return drivers.map((driver) => toResponse(driver, { forAdmin: true }));
}

export async function getDriver(id) {
  return toResponse(await findDriver({ id }), { forAdmin: true, withImages: true });
}

export async function createDriver({ name, email, phone, password }) {
  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  let user;
  try {
    user = await prisma.user.create({
      data: { name, email, phone, passwordHash, role: 'DRIVER', driverProfile: { create: {} } },
      select: { driverProfile: { select: { id: true } } },
    });
  } catch (error) {
    throw duplicateEmail(error);
  }
  return toResponse(await findDriver({ id: user.driverProfile.id }), { forAdmin: true });
}

export async function updateDriver(id, { availability, password, ...account }) {
  await findDriver({ id });
  // An admin reset: only the hash is stored
  if (password) account.passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  try {
    await prisma.driverProfile.update({
      where: { id },
      data: {
        ...(availability && { availability }),
        ...(Object.keys(account).length && { user: { update: account } }),
      },
    });
  } catch (error) {
    throw duplicateEmail(error);
  }
  return toResponse(await findDriver({ id }), { forAdmin: true });
}

// The comparison runs under the driver lock that submissions also take, so the
// documents cannot change between the check and the decision.
export async function setVerification(id, status, reviewedVersion, notes) {
  await prisma.$transaction(
    async (tx) => {
      if (!(await lockDriver(tx, id))) throw notFound();
      const licence = await tx.driverLicence.findUnique({ where: { driverProfileId: id } });
      if (!licence) throw new ApiError(409, 'This driver has not submitted a licence');
      if (licenceVersion(licence) !== reviewedVersion) {
        throw new ApiError(
          409,
          'The licence changed after you opened it. Reload the driver and review it again.'
        );
      }

      if (status === 'VERIFIED') {
        if (!licence.frontDocumentReference || !licence.backDocumentReference) {
          throw new ApiError(409, 'Both licence images are required before approval');
        }
        if (licence.expiryDate < today()) {
          throw new ApiError(409, 'This licence has expired and cannot be approved');
        }
      }
      await tx.driverProfile.update({
        where: { id },
        data: { verificationStatus: status, ...(notes !== undefined && { adminNotes: notes }) },
      });
    },
    { isolationLevel: 'ReadCommitted' }
  );
  return getDriver(id);
}

// Portal functions work from the signed-in user id, never from a driver id in the request.

export async function getOwnProfile(userId) {
  return toResponse(await findDriver({ userId }), { withImages: true });
}

export async function setAvailability(userId, availability) {
  const { id } = await findDriver({ userId });
  await prisma.driverProfile.update({ where: { id }, data: { availability } });
  return getOwnProfile(userId);
}

// A submission replaces the images that are sent and keeps the others.
export async function submitLicence(userId, { licenceNumber, expiryDate }, files) {
  if (expiryDate < today()) throw new ApiError(400, 'This licence has expired');

  const driver = await findDriver({ userId });
  const missing = SIDES.filter(
    (side) => !files[side] && !driver.licence?.[`${side}DocumentReference`]
  );
  if (missing.length) throw new ApiError(400, 'Front and back licence images are required');

  const uploaded = {};
  let replaced;
  try {
    for (const side of SIDES) {
      if (files[side]) uploaded[`${side}DocumentReference`] = await uploadLicenceImage(files[side]);
    }
    replaced = await prisma.$transaction(
      async (tx) => {
        await lockDriver(tx, driver.id);
        const current = await tx.driverLicence.findUnique({
          where: { driverProfileId: driver.id },
        });
        const data = { licenceNumber, expiryDate, ...uploaded };
        await tx.driverLicence.upsert({
          where: { driverProfileId: driver.id },
          create: { driverProfileId: driver.id, ...data },
          update: data,
        });
        await tx.driverProfile.update({
          where: { id: driver.id },
          data: { verificationStatus: 'PENDING_REVIEW' },
        });
        return Object.keys(uploaded).map((field) => current?.[field]).filter(Boolean);
      },
      { isolationLevel: 'ReadCommitted' }
    );
  } catch (error) {
    // Do not leave unreferenced documents behind
    await Promise.all(Object.values(uploaded).map(deleteLicenceImage));
    throw error;
  }
  await Promise.all(replaced.map(deleteLicenceImage));
  return getOwnProfile(userId);
}

// What a driver needs for a rental: no prices, payments or customer email.
// While the driver's licence is rejected, the customer's name and phone are withheld.
function toRental(booking) {
  const hideContact = booking.driver.verificationStatus === 'REJECTED';
  const { weeklyRate, ...vehicle } = toVehicleResponse(booking.vehicle);
  return {
    id: booking.id,
    reference: booking.reference,
    status: BOOKING_STATUSES[booking.status],
    vehicle,
    pickupLocation: booking.pickupLocation.name,
    returnLocation: booking.returnLocation.name,
    pickupDate: day(booking.pickupDate),
    pickupTime: booking.pickupTime,
    returnDate: day(booking.returnDate),
    returnTime: booking.returnTime,
    customerName: hideContact ? null : booking.contactName,
    customerPhone: hideContact ? null : booking.contactPhone,
  };
}

async function findRentals(userId, status, direction) {
  const bookings = await prisma.booking.findMany({
    where: { driver: { userId }, status },
    include: {
      driver: { select: { verificationStatus: true } },
      vehicle: { include: VEHICLE_INCLUDE },
      pickupLocation: { select: { name: true } },
      returnLocation: { select: { name: true } },
    },
    orderBy: { pickupDate: direction },
  });
  return bookings.map(toRental);
}

export const listAssignments = (userId) =>
  findRentals(userId, { notIn: RELEASED_STATUSES }, 'asc');

export const listHistory = (userId) => findRentals(userId, 'COMPLETED', 'desc');
