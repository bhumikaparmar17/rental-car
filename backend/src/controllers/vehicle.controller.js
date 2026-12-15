import { ApiError } from '../components/ApiError.js';
import { sendSuccess } from '../components/ApiResponse.js';
import * as validate from '../components/validators.js';
import { FUEL_TYPES, TRANSMISSIONS } from '../components/vehicleOptions.js';
import * as vehicles from '../services/vehicle.service.js';

const SORT_VALUES = ['default', 'price-asc', 'price-desc'];

const CLEANERS = {
  name: (value) => validate.text(value, 'Name', { max: 100 }),
  model: (value) => validate.text(value, 'Model', { max: 100 }),
  type: (value) => validate.text(value, 'Type', { max: 50 }),
  registration: (value) => validate.text(value, 'Registration', { max: 30 }),
  // Same range as the admin form
  seats: (value) => validate.integer(value, 'Seats', { min: 2, max: 12 }),
  transmission: (value) => validate.option(value, 'Transmission', TRANSMISSIONS),
  fuel: (value) => validate.option(value, 'Fuel', FUEL_TYPES),
  weeklyRate: (value) => validate.money(value, 'Weekly rate'),
  locationId: (value) => validate.integer(value, 'Location'),
  active: (value) => validate.flag(value, 'Active'),
  description: (value) =>
    validate.text(value, 'Description', { max: 2000, required: false, multiline: true }),
};
const OPTIONAL_ON_CREATE = ['active', 'description'];

// Only known fields are read; anything else in the body is ignored.
function vehicleData(req, { partial }) {
  const body = validate.jsonBody(req);
  const data = {};
  for (const [field, clean] of Object.entries(CLEANERS)) {
    const skip = body[field] === undefined && (partial || OPTIONAL_ON_CREATE.includes(field));
    if (!skip) data[field] = clean(body[field]);
  }
  if (!Object.keys(data).length) throw new ApiError(400, 'No vehicle fields provided');
  return data;
}

const vehicleId = (req) => validate.integer(req.params.id, 'Id');

// "All" and empty mean no filter, as in the frontend dropdowns
const present = (value) => value !== undefined && value !== '' && value !== 'All';

export async function listPublic(req, res) {
  const { location, type, pickupDate, returnDate, sortBy } = req.query;
  const filters = {};

  if (present(location)) filters.location = validate.text(location, 'Location', { max: 100 });
  if (present(type)) filters.type = validate.text(type, 'Type', { max: 50 });
  if (present(sortBy)) {
    if (!SORT_VALUES.includes(sortBy)) {
      throw new ApiError(400, `sortBy must be one of: ${SORT_VALUES.join(', ')}`);
    }
    filters.sortBy = sortBy;
  }
  if (pickupDate || returnDate) {
    filters.pickupDate = validate.isoDate(pickupDate, 'Pickup date');
    filters.returnDate = validate.isoDate(returnDate, 'Return date');
    if (filters.returnDate < filters.pickupDate) {
      throw new ApiError(400, 'Return date must be on or after the pickup date');
    }
  }

  sendSuccess(res, { vehicles: await vehicles.listPublicVehicles(filters) });
}

export async function listTypes(req, res) {
  sendSuccess(res, { types: await vehicles.listVehicleTypes() });
}

export async function getPublic(req, res) {
  sendSuccess(res, { vehicle: await vehicles.getPublicVehicle(vehicleId(req)) });
}

export async function listAll(req, res) {
  const { search, status } = req.query;
  const filters = {};

  if (present(search)) filters.search = validate.text(search, 'Search', { max: 100 });
  if (present(status)) {
    if (status !== 'Active' && status !== 'Inactive') {
      throw new ApiError(400, 'status must be Active or Inactive');
    }
    filters.active = status === 'Active';
  }

  sendSuccess(res, { vehicles: await vehicles.listAllVehicles(filters) });
}

export async function create(req, res) {
  const vehicle = await vehicles.createVehicle(vehicleData(req, { partial: false }));
  sendSuccess(res, { vehicle }, { status: 201, message: 'Vehicle created' });
}

export async function update(req, res) {
  const id = vehicleId(req);
  const vehicle = await vehicles.updateVehicle(id, vehicleData(req, { partial: true }));
  sendSuccess(res, { vehicle }, { message: 'Vehicle updated' });
}

export async function remove(req, res) {
  await vehicles.deleteVehicle(vehicleId(req));
  sendSuccess(res, null, { message: 'Vehicle deleted' });
}

export async function uploadImage(req, res) {
  const vehicle = await vehicles.addVehicleImage(vehicleId(req), req.file.buffer);
  sendSuccess(res, { vehicle }, { status: 201, message: 'Vehicle image saved' });
}

export async function deleteImage(req, res) {
  const imageId = validate.integer(req.params.imageId, 'Image id');
  const vehicle = await vehicles.deleteVehicleImage(vehicleId(req), imageId);
  sendSuccess(res, { vehicle }, { message: 'Vehicle image deleted' });
}

export async function reorderImages(req, res) {
  const { imageIds } = validate.jsonBody(req);
  if (!Array.isArray(imageIds) || !imageIds.length) {
    throw new ApiError(400, 'imageIds must be a list of image ids');
  }
  const ids = imageIds.map((imageId) => validate.integer(imageId, 'Image id'));
  const vehicle = await vehicles.reorderVehicleImages(vehicleId(req), ids);
  sendSuccess(res, { vehicle }, { message: 'Image order saved' });
}
