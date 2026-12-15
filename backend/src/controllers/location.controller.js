import { sendSuccess } from '../components/ApiResponse.js';
import * as validate from '../components/validators.js';
import * as locations from '../services/location.service.js';

const locationName = (req) => validate.text(validate.jsonBody(req).name, 'Name', { max: 100 });

export async function list(req, res) {
  sendSuccess(res, { locations: await locations.listLocations() });
}

export async function create(req, res) {
  const location = await locations.createLocation(locationName(req));
  sendSuccess(res, { location }, { status: 201, message: 'Location created' });
}

export async function update(req, res) {
  const id = validate.integer(req.params.id, 'Id');
  const location = await locations.renameLocation(id, locationName(req));
  sendSuccess(res, { location }, { message: 'Location updated' });
}

export async function remove(req, res) {
  await locations.deleteLocation(validate.integer(req.params.id, 'Id'));
  sendSuccess(res, null, { message: 'Location deleted' });
}
