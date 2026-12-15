import { ApiError } from '../components/ApiError.js';
import { sendSuccess } from '../components/ApiResponse.js';
import * as validate from '../components/validators.js';
import { PAYMENT_STATUSES } from '../components/bookingOptions.js';
import * as payments from '../services/payment.service.js';

const present = (value) => value !== undefined && value !== '' && value !== 'All';

// Accepts the label ("Paid (Demo)") or the code ("PAID")
function paymentStatus(value) {
  const match = Object.entries(PAYMENT_STATUSES).find((entry) => entry.includes(value));
  if (!match) {
    throw new ApiError(400, `Status must be one of: ${Object.values(PAYMENT_STATUSES).join(', ')}`);
  }
  return match[0];
}

export async function listMine(req, res) {
  sendSuccess(res, { payments: await payments.listCustomerPayments(req.user.id) });
}

export async function listAll(req, res) {
  const { search, status } = req.query;
  const filters = {};
  if (present(search)) filters.search = validate.text(search, 'Search', { max: 100 });
  if (present(status)) filters.status = paymentStatus(status);
  sendSuccess(res, { payments: await payments.listPayments(filters) });
}

export async function updateStatus(req, res) {
  const id = validate.integer(req.params.id, 'Id');
  const status = paymentStatus(validate.jsonBody(req).status);
  const payment = await payments.updatePaymentStatus(id, status);
  sendSuccess(res, { payment }, { message: 'Payment status updated' });
}
