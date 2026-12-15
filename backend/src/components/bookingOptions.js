// Database code -> label shown by the frontend
export const BOOKING_STATUSES = {
  PENDING: 'Pending',
  CONFIRMED: 'Confirmed',
  ACTIVE: 'Active',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
};

export const PAYMENT_STATUSES = {
  PENDING: 'Pending',
  PAID: 'Paid (Demo)',
  FAILED: 'Failed (Demo)',
  REFUNDED: 'Refunded (Demo)',
};

// The only methods the demo checkout offers. Free text is refused so that
// real card details can never be stored.
export const PAYMENT_METHODS = ['Demo Card •••• 4242', 'Demo Bank Transfer'];

// Bookings in these states no longer hold the vehicle
export const RELEASED_STATUSES = ['COMPLETED', 'CANCELLED'];
