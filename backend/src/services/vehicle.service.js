import { prisma } from '../config/db.js';
import { ApiError } from '../components/ApiError.js';
import { DEFAULT_VEHICLE_TYPES, FUEL_TYPES, TRANSMISSIONS } from '../components/vehicleOptions.js';
import { RELEASED_STATUSES } from '../components/bookingOptions.js';
import { deleteImage, uploadVehicleImage } from './cloudinary.service.js';

export const INCLUDE = {
  location: { select: { name: true } },
  images: { select: { id: true, imageUrl: true }, orderBy: { sortOrder: 'asc' } },
};

const SORT_ORDERS = {
  'price-asc': [{ weeklyRate: 'asc' }, { id: 'desc' }],
  'price-desc': [{ weeklyRate: 'desc' }, { id: 'desc' }],
};
const NEWEST_FIRST = [{ id: 'desc' }];

// The shape the frontend pages already use
export function toResponse({ images, location, ...vehicle }) {
  const gallery = images.map((image) => image.imageUrl);
  return {
    id: vehicle.id,
    name: vehicle.name,
    model: vehicle.model,
    type: vehicle.type,
    registration: vehicle.registration,
    seats: vehicle.seats,
    transmission: TRANSMISSIONS[vehicle.transmission],
    fuel: FUEL_TYPES[vehicle.fuel],
    weeklyRate: Number(vehicle.weeklyRate),
    locationId: vehicle.locationId,
    location: location.name,
    active: vehicle.active,
    description: vehicle.description ?? '',
    image: gallery[0] ?? null,
    gallery,
    // The ids are what the admin screen deletes and reorders by
    images: images.map((image) => ({ id: image.id, url: image.imageUrl })),
  };
}

const notFound = () => new ApiError(404, 'Vehicle not found');

async function assertLocationExists(id) {
  const location = await prisma.location.findUnique({ where: { id }, select: { id: true } });
  if (!location) throw new ApiError(400, 'Location not found');
}

const duplicateRegistration = (error) =>
  error.code === 'P2002'
    ? new ApiError(409, 'A vehicle with this registration already exists')
    : error;

export async function listPublicVehicles({ location, type, pickupDate, returnDate, sortBy }) {
  const where = { active: true };
  if (location) where.location = { name: location };
  if (type) where.type = type;
  if (pickupDate && returnDate) {
    // Both end dates are inclusive, as in the frontend: no same-day turnover
    where.bookings = {
      none: {
        status: { notIn: RELEASED_STATUSES },
        pickupDate: { lte: returnDate },
        returnDate: { gte: pickupDate },
      },
    };
  }
  const vehicles = await prisma.vehicle.findMany({
    where,
    include: INCLUDE,
    orderBy: SORT_ORDERS[sortBy] ?? NEWEST_FIRST,
  });
  return vehicles.map(toResponse);
}

// The usual types plus any the admin has added to a vehicle; spelling differences in case are one type
export async function listVehicleTypes() {
  const rows = await prisma.vehicle.findMany({ where: { active: true }, select: { type: true } });
  const types = new Map();
  for (const type of [...DEFAULT_VEHICLE_TYPES, ...rows.map((row) => row.type)]) {
    if (!types.has(type.toLowerCase())) types.set(type.toLowerCase(), type);
  }
  return [...types.values()].sort((a, b) => a.localeCompare(b));
}

export async function listAllVehicles({ search, active }) {
  const where = {};
  if (active !== undefined) where.active = active;
  if (search) {
    where.OR = ['name', 'model', 'registration'].map((field) => ({ [field]: { contains: search } }));
  }
  const vehicles = await prisma.vehicle.findMany({ where, include: INCLUDE, orderBy: NEWEST_FIRST });
  return vehicles.map(toResponse);
}

export async function getPublicVehicle(id) {
  const vehicle = await prisma.vehicle.findFirst({ where: { id, active: true }, include: INCLUDE });
  if (!vehicle) throw notFound();
  return toResponse(vehicle);
}

export async function createVehicle(data) {
  await assertLocationExists(data.locationId);
  try {
    return toResponse(await prisma.vehicle.create({ data, include: INCLUDE }));
  } catch (error) {
    throw duplicateRegistration(error);
  }
}

export async function updateVehicle(id, data) {
  if (data.locationId !== undefined) await assertLocationExists(data.locationId);
  try {
    return toResponse(await prisma.vehicle.update({ where: { id }, data, include: INCLUDE }));
  } catch (error) {
    if (error.code === 'P2025') throw notFound();
    throw duplicateRegistration(error);
  }
}

export async function deleteVehicle(id) {
  const vehicle = await prisma.vehicle.findUnique({
    where: { id },
    select: { images: { select: { publicId: true } }, _count: { select: { bookings: true } } },
  });
  if (!vehicle) throw notFound();
  if (vehicle._count.bookings > 0) {
    throw new ApiError(
      409,
      'This vehicle has booking history and cannot be deleted. Deactivate it instead.'
    );
  }
  // Image rows are removed by cascade. Bookings are protected by their foreign key.
  await prisma.vehicle.delete({ where: { id } });
  await Promise.all(vehicle.images.map((image) => deleteImage(image.publicId)));
}

const MAX_IMAGES = 8;

const readResponse = async (id) =>
  toResponse(await prisma.vehicle.findUnique({ where: { id }, include: INCLUDE }));

// Changes to one vehicle's gallery run one at a time, behind a lock on its row
function withGallery(vehicleId, work) {
  return prisma.$transaction(
    async (tx) => {
      const rows = await tx.$queryRaw`SELECT id FROM vehicle WHERE id = ${vehicleId} FOR UPDATE`;
      if (!rows.length) throw notFound();
      const images = await tx.vehicleImage.findMany({
        where: { vehicleId },
        select: { id: true, publicId: true, sortOrder: true },
        orderBy: { sortOrder: 'asc' },
      });
      return work(tx, images);
    },
    { isolationLevel: 'ReadCommitted' }
  );
}

const tooMany = () => new ApiError(409, `A vehicle can have at most ${MAX_IMAGES} images`);

// The first image in the order is the main one
export async function addVehicleImage(id, buffer) {
  const exists = await prisma.vehicle.findUnique({
    where: { id },
    select: { images: { select: { id: true } } },
  });
  if (!exists) throw notFound();
  // Checked before uploading, and again under the lock
  if (exists.images.length >= MAX_IMAGES) throw tooMany();

  const uploaded = await uploadVehicleImage(buffer);
  try {
    await withGallery(id, async (tx, images) => {
      if (images.length >= MAX_IMAGES) throw tooMany();
      const sortOrder = images.length ? images.at(-1).sortOrder + 1 : 0;
      await tx.vehicleImage.create({ data: { vehicleId: id, ...uploaded, sortOrder } });
    });
  } catch (error) {
    // Do not leave an unreferenced file behind
    await deleteImage(uploaded.publicId);
    throw error;
  }
  return readResponse(id);
}

export async function deleteVehicleImage(id, imageId) {
  const removed = await withGallery(id, async (tx, images) => {
    const image = images.find((item) => item.id === imageId);
    if (!image) throw new ApiError(404, 'Image not found');
    await tx.vehicleImage.deleteMany({ where: { id: imageId } });
    return image;
  });
  await deleteImage(removed.publicId);
  return readResponse(id);
}

// imageIds must be every image of this vehicle, in the new order
export async function reorderVehicleImages(id, imageIds) {
  await withGallery(id, async (tx, images) => {
    const current = new Set(images.map((image) => image.id));
    if (
      imageIds.length !== current.size ||
      new Set(imageIds).size !== current.size ||
      !imageIds.every((imageId) => current.has(imageId))
    ) {
      throw new ApiError(409, 'The images have changed. Reload and try again.');
    }
    for (const [sortOrder, imageId] of imageIds.entries()) {
      await tx.vehicleImage.update({ where: { id: imageId }, data: { sortOrder } });
    }
  });
  return readResponse(id);
}
