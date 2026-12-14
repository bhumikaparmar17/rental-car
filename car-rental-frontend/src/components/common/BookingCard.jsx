import { BookingStatus, PaymentStatusBadge } from './StatusBadge';

export function BookingCard({ booking, showPayment = true, action }) {
  return (
    <div className="rounded-xl border border-border-warm bg-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-navy">{booking.reference}</span>
          <BookingStatus status={booking.status} />
          {showPayment && <PaymentStatusBadge status={booking.paymentStatus} />}
        </div>
        <p className="text-sm text-charcoal font-medium">
          {booking.vehicle?.name || 'Vehicle'} · {booking.pickupDate} to {booking.returnDate}
        </p>
        <p className="text-xs text-slate-muted">
          Pickup: {booking.pickupLocation} · Return: {booking.returnLocation}
        </p>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        {booking.totalAmount !== undefined && (
          <span className="text-sm font-semibold text-navy">${booking.totalAmount}</span>
        )}
        {action}
      </div>
    </div>
  );
}
