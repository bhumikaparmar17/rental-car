import { prisma } from '../config/db.js';
import { ApiError } from '../components/ApiError.js';

const FIELDS = { id: true, name: true };

const duplicateName = (error) =>
  error.code === 'P2002' ? new ApiError(409, 'A location with this name already exists') : error;

export function listLocations() {
  return prisma.location.findMany({ select: FIELDS, orderBy: { id: 'asc' } });
}

export async function createLocation(name) {
  try {
    return await prisma.location.create({ data: { name }, select: FIELDS });
  } catch (error) {
    throw duplicateName(error);
  }
}

export async function renameLocation(id, name) {
  try {
    return await prisma.location.update({ where: { id }, data: { name }, select: FIELDS });
  } catch (error) {
    throw duplicateName(error);
  }
}

export async function deleteLocation(id) {
  const location = await prisma.location.findUnique({
    where: { id },
    select: {
      _count: { select: { vehicles: true, pickupBookings: true, returnBookings: true } },
    },
  });
  if (!location) throw new ApiError(404, 'Location not found');
  if (Object.values(location._count).some((count) => count > 0)) {
    throw new ApiError(409, 'This location is used by vehicles or bookings and cannot be deleted');
  }
  // The foreign keys also block this if a relation appears after the check above.
  await prisma.location.delete({ where: { id } });
}
