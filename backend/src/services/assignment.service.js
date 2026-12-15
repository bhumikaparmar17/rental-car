import { prisma } from '../config/db.js';
import { ApiError } from '../components/ApiError.js';
import { read, toAdminResponse, withVehicleLock } from './booking.service.js';
import { CANDIDATE_SELECT, ineligibleReason, lockDriver } from './eligibility.service.js';

// A driver can be assigned, changed or removed only before the rental starts.
const ASSIGNABLE = ['PENDING', 'CONFIRMED'];

async function findAssignable(client, id) {
  const booking = await client.booking.findUnique({
    where: { id },
    select: { id: true, vehicleId: true, status: true, pickupDate: true, returnDate: true },
  });
  if (!booking) throw new ApiError(404, 'Booking not found');
  if (!ASSIGNABLE.includes(booking.status)) {
    throw new ApiError(409, 'The driver can only be changed on a Pending or Confirmed booking');
  }
  return booking;
}

// Every driver, with the reason for those who cannot take this booking
export async function listEligibleDrivers(bookingId) {
  const booking = await findAssignable(prisma, bookingId);
  const drivers = await prisma.driverProfile.findMany({
    where: { user: { role: 'DRIVER' } },
    select: CANDIDATE_SELECT,
    orderBy: { id: 'asc' },
  });

  return Promise.all(
    drivers.map(async (driver) => {
      const reason = await ineligibleReason(prisma, driver, booking);
      return { id: driver.id, name: driver.user.name, eligible: !reason, ineligibleReason: reason };
    })
  );
}

export async function assignDriver(bookingId, driverId) {
  const { vehicleId } = await findAssignable(prisma, bookingId);

  return withVehicleLock(vehicleId, async (tx) => {
    // Everything is checked again under the locks; the list above may be stale.
    const booking = await findAssignable(tx, bookingId);
    if (!(await lockDriver(tx, driverId))) throw new ApiError(404, 'Driver not found');
    const driver = await tx.driverProfile.findUnique({
      where: { id: driverId },
      select: CANDIDATE_SELECT,
    });
    const reason = await ineligibleReason(tx, driver, booking);
    if (reason) throw new ApiError(409, `This driver cannot be assigned. ${reason}`);

    await tx.booking.update({ where: { id: bookingId }, data: { driverId } });
    return toAdminResponse(tx, await read(tx, bookingId));
  });
}

// Only the assignment is cleared. Removing a driver who is not there succeeds.
export async function unassignDriver(bookingId) {
  const { vehicleId } = await findAssignable(prisma, bookingId);

  return withVehicleLock(vehicleId, async (tx) => {
    await findAssignable(tx, bookingId);
    await tx.booking.update({ where: { id: bookingId }, data: { driverId: null } });
    return toAdminResponse(tx, await read(tx, bookingId));
  });
}
