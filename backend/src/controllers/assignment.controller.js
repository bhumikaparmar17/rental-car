import { sendSuccess } from '../components/ApiResponse.js';
import * as validate from '../components/validators.js';
import * as assignments from '../services/assignment.service.js';

const bookingId = (req) => validate.integer(req.params.id, 'Id');

export async function eligibleDrivers(req, res) {
  sendSuccess(res, { drivers: await assignments.listEligibleDrivers(bookingId(req)) });
}

export async function assign(req, res) {
  const id = bookingId(req);
  const driverId = validate.integer(validate.jsonBody(req).driverId, 'Driver');
  const booking = await assignments.assignDriver(id, driverId);
  sendSuccess(res, { booking }, { message: 'Driver assigned' });
}

export async function unassign(req, res) {
  const booking = await assignments.unassignDriver(bookingId(req));
  sendSuccess(res, { booking }, { message: 'Driver removed' });
}
