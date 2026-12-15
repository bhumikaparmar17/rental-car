import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import {
  useAssignDriverMutation,
  useGetBookingQuery,
  useGetEligibleDriversQuery,
  useUnassignDriverMutation,
  useUpdateBookingStatusMutation,
} from '../../services/api';
import { recordOf } from '../../utils/queryState';
import { DataState } from '../../components/common/DataState';
import { useToast } from '../../app/ToastContext';
import { PageHeader } from '../../components/common/PageHeader';
import { VehicleSummary } from '../../components/common/VehicleSummary';
import { DriverProfile } from '../../components/common/DriverProfile';
import { BookingStatus, PaymentStatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { inputClassName } from '../../components/common/FormField';
import { PageTransition } from '../../components/common/MotionPrimitives';

const BOOKING_STATUSES = ['Pending', 'Confirmed', 'Active', 'Completed', 'Cancelled'];

// Drivers can only be changed before the rental starts
const canAssign = (booking) => booking.status === 'Pending' || booking.status === 'Confirmed';

export function AdminBookingDetailPage() {
  const { id } = useParams();
  const { showToast } = useToast();

  const query = useGetBookingQuery(id);
  const booking = recordOf(query);
  const [updateStatus] = useUpdateBookingStatusMutation();
  const [assignDriver] = useAssignDriverMutation();
  const [unassignDriver] = useUnassignDriverMutation();
  const [statusDraft, setStatusDraft] = useState('');
  const [assignOpen, setAssignOpen] = useState(false);
  const [selectedDriverId, setSelectedDriverId] = useState('');
  const [busy, setBusy] = useState(false);

  // The server decides who is eligible; only asked while the dialog is open
  const eligible = useGetEligibleDriversQuery(id, { skip: !assignOpen });

  useEffect(() => setStatusDraft(booking?.status || ''), [booking?.status]);

  if (booking === undefined) return <DataState query={query} />;

  if (!booking) {
    return (
      <EmptyState
        title="Booking not found"
        action={
          <Link to="/admin/bookings">
            <Button size="sm">Back to Bookings</Button>
          </Link>
        }
      />
    );
  }

  const eligibleList = eligible.data || [];

  // Runs a change and reports the server's answer
  const run = async (action, message) => {
    setBusy(true);
    try {
      await action().unwrap();
      showToast(message, 'success');
      return true;
    } catch (err) {
      showToast(err.message || 'Could not update the booking.', 'error');
      return false;
    } finally {
      setBusy(false);
    }
  };

  const handleSaveStatus = () =>
    run(
      () => updateStatus({ id: booking.id, status: statusDraft }),
      `Booking ${booking.reference} updated to ${statusDraft}.`
    );

  const handleAssignDriver = async () => {
    if (!selectedDriverId) return;
    const done = await run(
      () => assignDriver({ id: booking.id, driverId: selectedDriverId }),
      'Driver assigned to booking.'
    );
    if (done) setAssignOpen(false);
  };

  const handleUnassign = () =>
    run(() => unassignDriver(booking.id), 'Driver unassigned from booking.');

  return (
    <PageTransition className="space-y-5">
      <div className="flex items-center gap-2.5 text-xs text-slate-muted">
        <Link
          to="/admin/bookings"
          aria-label="Back to Bookings"
          className="h-8 w-8 rounded-lg border border-border-warm bg-surface flex items-center justify-center text-charcoal hover:border-gold/70 hover:text-obsidian transition-colors shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <Link to="/admin/bookings" className="hover:text-obsidian">
            Bookings
          </Link>{' '}
          / <span className="text-charcoal">{booking.reference}</span>
        </div>
      </div>

      <PageHeader
        title={`Booking ${booking.reference}`}
        description={`Created on ${booking.createdAt} · ${booking.weeks} week(s)`}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={statusDraft}
              onChange={(e) => setStatusDraft(e.target.value)}
              className={`${inputClassName} w-36`}
              aria-label="Booking status"
            >
              {BOOKING_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <Button
              onClick={handleSaveStatus}
              variant="primary"
              loading={busy}
              disabled={statusDraft === booking.status}
            >
              Save Status
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Customer Details */}
        <div className="rounded-xl border border-border-warm bg-surface p-4 space-y-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-muted">
            Customer Details
          </h2>
          <p className="text-sm font-semibold text-navy">{booking.customerName}</p>
          <p className="text-xs text-slate-muted">{booking.customerEmail}</p>
          <p className="text-xs text-slate-muted">{booking.customerPhone}</p>
        </div>

        {/* Rental Dates & Locations */}
        <div className="rounded-xl border border-border-warm bg-surface p-4 space-y-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-muted">
            Rental & Pickup Details
          </h2>
          <p className="text-sm text-charcoal">
            <span className="font-medium">Dates:</span> {booking.pickupDate} ({booking.pickupTime}) →{' '}
            {booking.returnDate} ({booking.returnTime})
          </p>
          <p className="text-xs text-slate-muted">Pickup: {booking.pickupLocation}</p>
          <p className="text-xs text-slate-muted">Return: {booking.returnLocation}</p>
        </div>

        {/* Payment Summary */}
        <div className="rounded-xl border border-border-warm bg-surface p-4 space-y-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-muted">
            Payment Summary
          </h2>
          <div className="flex items-center justify-between">
            <span className="text-lg font-semibold text-navy">${booking.totalAmount}</span>
            <PaymentStatusBadge status={booking.paymentStatus} />
          </div>
          <div className="flex items-center justify-between text-xs text-slate-muted">
            <span>Current Booking Status</span>
            <BookingStatus status={booking.status} />
          </div>
        </div>
      </div>

      {/* Vehicle Details */}
      <div className="rounded-xl border border-border-warm bg-surface p-4 space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-muted">
          Vehicle Details
        </h2>
        <VehicleSummary vehicle={booking.vehicle} />
      </div>

      {/* Assigned Driver */}
      <div className="rounded-xl border border-border-warm bg-surface p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-muted">
            Assigned Driver
          </h2>
          {canAssign(booking) && (
            <div className="flex flex-wrap items-center gap-2">
              {booking.assignedDriver && (
                <Button size="sm" variant="secondary" onClick={handleUnassign} disabled={busy}>
                  Unassign
                </Button>
              )}
              <Button
                size="sm"
                variant="gold"
                onClick={() => {
                  setSelectedDriverId(booking.assignedDriverId || '');
                  setAssignOpen(true);
                }}
              >
                {booking.assignedDriver ? 'Change Driver' : 'Assign Driver'}
              </Button>
            </div>
          )}
        </div>
        {booking.driverWarning && (
          <div className="rounded-lg border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-900">
            {booking.driverWarning}
          </div>
        )}
        <DriverProfile driver={booking.assignedDriver} />
      </div>

      {/* Driver Assignment Dialog */}
      <Modal
        open={assignOpen}
        onClose={() => setAssignOpen(false)}
        title="Assign a Driver"
        footer={
          <>
            <Button variant="secondary" onClick={() => setAssignOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              disabled={!selectedDriverId}
              loading={busy}
              onClick={handleAssignDriver}
            >
              Assign
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <p className="text-xs text-slate-muted">
            Eligible drivers for <strong>{booking.pickupDate}</strong> to{' '}
            <strong>{booking.returnDate}</strong>. Unverified, unavailable, or date-conflicting
            drivers cannot be selected.
          </p>

          <div className="space-y-2">
            {!eligible.data && <DataState query={eligible} />}
            {eligible.data && eligibleList.length === 0 && (
              <p className="text-sm text-slate-muted">No drivers have been added yet.</p>
            )}
            {eligibleList.map((drv) => (
              <label
                key={drv.id}
                className={`flex items-center justify-between gap-3 rounded-lg border p-3 text-sm transition-colors ${
                  drv.eligible
                    ? selectedDriverId === drv.id
                      ? 'border-navy bg-ivory cursor-pointer'
                      : 'border-border-warm hover:bg-surface-warm cursor-pointer'
                    : 'border-border-warm bg-slate-50 opacity-60 cursor-not-allowed'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <input
                    type="radio"
                    name="assignDriver"
                    value={drv.id}
                    disabled={!drv.eligible}
                    checked={selectedDriverId === drv.id}
                    onChange={() => setSelectedDriverId(drv.id)}
                  />
                  <div>
                    <p className="font-medium text-navy">{drv.name}</p>
                    <p className="text-xs text-slate-muted">
                      {drv.eligible ? 'Verified · Available' : drv.ineligibleReason}
                    </p>
                  </div>
                </div>
              </label>
            ))}
          </div>
        </div>
      </Modal>
    </PageTransition>
  );
}
