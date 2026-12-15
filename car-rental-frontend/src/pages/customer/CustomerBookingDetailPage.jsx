import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import {
  useCancelBookingMutation,
  useGetCustomerBookingQuery,
  usePayBookingMutation,
  useUpdateBookingDatesMutation,
} from '../../services/api';
import { recordOf } from '../../utils/queryState';
import { calculateWeeklyQuote } from '../../utils/quote';
import { DataState } from '../../components/common/DataState';
import { useToast } from '../../app/ToastContext';
import { PageHeader } from '../../components/common/PageHeader';
import { VehicleSummary } from '../../components/common/VehicleSummary';
import { DriverProfile } from '../../components/common/DriverProfile';
import { BookingStatus, PaymentStatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { FormField, inputClassName } from '../../components/common/FormField';
import { PageTransition } from '../../components/common/MotionPrimitives';

export function CustomerBookingDetailPage() {
  const { id } = useParams();
  const { showToast } = useToast();
  const query = useGetCustomerBookingQuery(id);
  const booking = recordOf(query);
  const [updateDates, { isLoading: saving }] = useUpdateBookingDatesMutation();
  const [cancelBooking] = useCancelBookingMutation();
  const [payBooking, { isLoading: paying }] = usePayBookingMutation();
  const [payOpen, setPayOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('Demo Card •••• 4242');
  const [paymentOutcome, setPaymentOutcome] = useState('success');

  const [editOpen, setEditOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [pickupDate, setPickupDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [editError, setEditError] = useState('');

  if (booking === undefined) return <DataState query={query} />;

  if (!booking) {
    return (
      <EmptyState
        title="Booking not found"
        action={
          <Link to="/customer/bookings">
            <Button size="sm">Back to My Bookings</Button>
          </Link>
        }
      />
    );
  }

  const canModify = booking.status === 'Pending' || booking.status === 'Confirmed';
  const canPay = canModify && ['Failed (Demo)', 'Pending'].includes(booking.paymentStatus);
  const liveQuote = calculateWeeklyQuote(
    pickupDate,
    returnDate,
    booking.weeklyRate
  );

  const handlePay = async (e) => {
    e.preventDefault();
    try {
      const updated = await payBooking({ id: booking.id, paymentMethod, paymentOutcome }).unwrap();
      setPayOpen(false);
      const paid = updated.paymentStatus === 'Paid (Demo)';
      showToast(
        paid ? 'Demo payment successful.' : 'Demo payment failed. You can try again.',
        paid ? 'success' : 'error'
      );
    } catch (err) {
      setPayOpen(false);
      showToast(err.message || 'Could not record the payment.', 'error');
    }
  };

  const openEditModal = () => {
    setEditError('');
    setPickupDate(booking.pickupDate);
    setReturnDate(booking.returnDate);
    setEditOpen(true);
  };

  const handleSaveDates = async (e) => {
    e.preventDefault();
    setEditError('');
    try {
      await updateDates({ id: booking.id, pickupDate, returnDate }).unwrap();
      setEditOpen(false);
      showToast(`Dates updated for ${booking.reference}.`, 'success');
    } catch (err) {
      setEditError(err.message || 'Could not update booking dates.');
    }
  };

  const handleConfirmCancel = async () => {
    try {
      await cancelBooking(booking.id).unwrap();
      setCancelOpen(false);
      showToast(`Booking ${booking.reference} cancelled.`, 'info');
    } catch (err) {
      setCancelOpen(false);
      showToast(err.message || 'Could not cancel booking.', 'error');
    }
  };

  return (
    <PageTransition className="space-y-5">
      <div className="flex items-center gap-2.5 text-xs text-slate-muted">
        <Link
          to="/customer/bookings"
          aria-label="Back to My Bookings"
          className="h-8 w-8 rounded-lg border border-border-warm bg-surface flex items-center justify-center text-charcoal hover:border-gold/70 hover:text-obsidian transition-colors shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <Link to="/customer/bookings" className="hover:text-obsidian">
            My Bookings
          </Link>{' '}
          / <span className="text-charcoal">{booking.reference}</span>
        </div>
      </div>

      <PageHeader
        title={`Booking ${booking.reference}`}
        description={`Booked on ${booking.createdAt}`}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <PaymentStatusBadge status={booking.paymentStatus} />
            <BookingStatus status={booking.status} />
            {canPay && (
              <Button size="sm" variant="gold" onClick={() => setPayOpen(true)}>
                Pay Now
              </Button>
            )}
            {canModify && (
              <>
                <Button size="sm" variant="secondary" onClick={openEditModal}>
                  Edit Dates
                </Button>
                <Button size="sm" variant="danger" onClick={() => setCancelOpen(true)}>
                  Cancel Booking
                </Button>
              </>
            )}
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xl border border-border-warm bg-surface p-4 space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-muted">
            Selected Vehicle
          </h2>
          <VehicleSummary vehicle={booking.vehicle} />
        </div>

        <div className="rounded-xl border border-border-warm bg-surface p-4 space-y-2.5 text-sm">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-muted">
            Weekly Rental Summary
          </h2>
          <div className="flex justify-between gap-4">
            <span className="text-slate-muted shrink-0">Pickup</span>
            <span className="text-right">
              {booking.pickupDate} ({booking.pickupTime}) · {booking.pickupLocation}
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-slate-muted shrink-0">Return</span>
            <span className="text-right">
              {booking.returnDate} ({booking.returnTime}) · {booking.returnLocation}
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-slate-muted shrink-0">Weekly calculation</span>
            <span className="text-right">
              {booking.weeks} {booking.weeks === 1 ? 'week' : 'weeks'} × ${booking.weeklyRate}/wk
            </span>
          </div>
          <div className="flex justify-between gap-4 pt-2 border-t border-border-warm font-semibold text-obsidian">
            <span>Total (Demo)</span>
            <span>${booking.totalAmount}</span>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-border-warm bg-surface p-4 space-y-2.5">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-muted">
          Assigned Driver
        </h2>
        <DriverProfile
          driver={booking.assignedDriver}
          showVerification={false}
          showAvailability={false}
        />
      </div>

      <Modal
        open={payOpen}
        onClose={() => setPayOpen(false)}
        title={`Demo Payment — ${booking.reference}`}
        maxWidth="max-w-md"
      >
        <form onSubmit={handlePay} className="space-y-3.5">
          <p className="text-sm text-charcoal">
            Amount: <strong>${booking.totalAmount}</strong>. No real money is collected.
          </p>
          <FormField label="Payment method">
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className={inputClassName}
            >
              <option value="Demo Card •••• 4242">Demo Card •••• 4242</option>
              <option value="Demo Bank Transfer">Demo Bank Transfer</option>
            </select>
          </FormField>
          <FormField label="Simulated payment result">
            <select
              value={paymentOutcome}
              onChange={(e) => setPaymentOutcome(e.target.value)}
              className={inputClassName}
            >
              <option value="success">Simulate Success — Paid (Demo)</option>
              <option value="failed">Simulate Failure — Failed (Demo)</option>
            </select>
          </FormField>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setPayOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="gold" loading={paying}>
              Pay
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title={`Edit Dates — ${booking.reference}`}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSaveDates} className="space-y-3.5">
          {editError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {editError}
            </div>
          )}

          <FormField label="Pickup date">
            <input
              type="date"
              value={pickupDate}
              onChange={(e) => {
                const next = e.target.value;
                setPickupDate(next);
                if (returnDate && next && returnDate < next) {
                  setReturnDate(next);
                }
              }}
              className={inputClassName}
              required
            />
          </FormField>

          <FormField label="Return date">
            <input
              type="date"
              value={returnDate}
              min={pickupDate}
              onChange={(e) => setReturnDate(e.target.value)}
              className={inputClassName}
              required
            />
          </FormField>

          <div className="rounded-lg border border-border-warm bg-surface-warm px-3.5 py-2.5 flex items-center justify-between text-xs">
            <span className="text-slate-muted">
              Updated quote ({liveQuote.weeks} {liveQuote.weeks === 1 ? 'week' : 'weeks'} × ${booking.weeklyRate}/wk)
            </span>
            <span className="text-sm font-semibold text-obsidian">${liveQuote.total}</span>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={saving}>
              Save Dates
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={handleConfirmCancel}
        title="Cancel Booking"
        message={
          booking.paymentStatus === 'Paid (Demo)'
            ? `Are you sure you want to cancel booking ${booking.reference}? The demo payment will be marked as Refunded (Demo).`
            : `Are you sure you want to cancel booking ${booking.reference}?`
        }
        confirmLabel="Yes, Cancel Booking"
      />
    </PageTransition>
  );
}
