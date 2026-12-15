// Demo payments only. No gateway is contacted and no money moves.
import { prisma } from '../config/db.js';
import { ApiError } from '../components/ApiError.js';
import { PAYMENT_STATUSES } from '../components/bookingOptions.js';
import { today } from '../components/today.js';
import { withVehicleLock } from './booking.service.js';

const INCLUDE = { booking: { select: { reference: true, contactName: true } } };
const NEWEST_FIRST = { id: 'desc' };

// Admin status changes. Refunded is final.
const TRANSITIONS = {
  PENDING: ['PAID', 'FAILED'],
  FAILED: ['PAID'],
  PAID: ['REFUNDED'],
  REFUNDED: [],
};

const toResponse = (payment) => ({
  id: payment.id,
  bookingId: payment.bookingId,
  bookingRef: payment.booking.reference,
  customerName: payment.booking.contactName,
  amount: Number(payment.amount),
  method: payment.method,
  date: payment.paymentDate.toISOString().slice(0, 10),
  status: PAYMENT_STATUSES[payment.status],
});

async function find(where) {
  const payments = await prisma.payment.findMany({ where, include: INCLUDE, orderBy: NEWEST_FIRST });
  return payments.map(toResponse);
}

export const listCustomerPayments = (customerId) => find({ booking: { customerId } });

export function listPayments({ search, status }) {
  const where = {};
  if (status) where.status = status;
  if (search) {
    where.OR = [
      { booking: { reference: { contains: search } } },
      { booking: { contactName: { contains: search } } },
    ];
  }
  return find(where);
}

export async function updatePaymentStatus(id, status) {
  const found = await prisma.payment.findUnique({
    where: { id },
    select: { booking: { select: { vehicleId: true } } },
  });
  if (!found) throw new ApiError(404, 'Payment not found');

  // Same lock as booking changes, so a payment cannot change during a cancellation
  return withVehicleLock(found.booking.vehicleId, async (tx) => {
    const current = await tx.payment.findUnique({
      where: { id },
      select: { status: true, booking: { select: { status: true } } },
    });
    if (!TRANSITIONS[current.status].includes(status)) {
      throw new ApiError(
        409,
        `A ${PAYMENT_STATUSES[current.status]} payment cannot be changed to ${PAYMENT_STATUSES[status]}`
      );
    }
    if (status === 'PAID' && current.booking.status === 'CANCELLED') {
      throw new ApiError(409, 'A cancelled booking cannot be marked as paid');
    }
    const updated = await tx.payment.update({
      where: { id },
      data: { status, ...(status === 'PAID' && { paymentDate: today() }) },
      include: INCLUDE,
    });
    return toResponse(updated);
  });
}
