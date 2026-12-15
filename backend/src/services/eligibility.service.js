// Who may be assigned to a booking. Used when listing, assigning and changing dates.
import { RELEASED_STATUSES } from '../components/bookingOptions.js';
import { VERIFICATION_STATUSES } from '../components/driverOptions.js';
import { today } from '../components/today.js';

export const CANDIDATE_SELECT = {
  id: true,
  availability: true,
  verificationStatus: true,
  licence: { select: { expiryDate: true } },
  user: { select: { name: true, role: true } },
};

// Serialises everything that decides whether this driver is free.
// Always taken after the vehicle lock, never before it, so requests cannot deadlock.
export async function lockDriver(tx, driverId) {
  const rows = await tx.$queryRaw`SELECT id FROM driverprofile WHERE id = ${driverId} FOR UPDATE`;
  return rows.length > 0;
}

// Returns why the driver cannot take the booking, or null if they can.
export async function ineligibleReason(client, driver, { id, pickupDate, returnDate }) {
  if (driver.user.role !== 'DRIVER') return 'Not a driver account';
  if (driver.verificationStatus !== 'VERIFIED') {
    return `Verification: ${VERIFICATION_STATUSES[driver.verificationStatus]}`;
  }
  if (driver.availability !== 'AVAILABLE') return 'Marked Unavailable';

  // The licence must cover the whole rental, and must not have expired already.
  const validUntil = returnDate > today() ? returnDate : today();
  if (!driver.licence || driver.licence.expiryDate < validUntil) {
    return 'Licence is not valid for the whole rental';
  }

  const clash = await client.booking.findFirst({
    where: {
      driverId: driver.id,
      id: { not: id },
      status: { notIn: RELEASED_STATUSES },
      pickupDate: { lte: returnDate },
      returnDate: { gte: pickupDate },
    },
    select: { id: true },
  });
  return clash ? 'Date conflict with another booking' : null;
}
