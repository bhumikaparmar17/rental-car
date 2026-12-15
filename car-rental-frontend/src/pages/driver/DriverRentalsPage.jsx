import { useEffect, useRef, useState } from 'react';
import {
  useGetDriverAssignmentsQuery,
  useGetDriverProfileQuery,
  useSetDriverAvailabilityMutation,
} from '../../services/api';
import { DataState } from '../../components/common/DataState';
import { useToast } from '../../app/ToastContext';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/common/DataTable';
import { BookingStatus } from '../../components/common/StatusBadge';
import { VehicleSummary } from '../../components/common/VehicleSummary';
import { Button } from '../../components/common/Button';
import { PageTransition } from '../../components/common/MotionPrimitives';

export function DriverRentalsPage() {
  const { showToast } = useToast();
  const profileQuery = useGetDriverProfileQuery();
  const assignmentQuery = useGetDriverAssignmentsQuery();
  const [selectedId, setSelectedId] = useState(null);
  const detailsRef = useRef(null);
  const [setAvailability] = useSetDriverAvailabilityMutation();

  // The details open below the table, so bring them into view
  useEffect(() => {
    if (selectedId !== null) detailsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [selectedId]);

  const profile = profileQuery.data;
  const assignments = assignmentQuery.data;
  if (!profile) return <DataState query={profileQuery} />;
  if (!assignments) return <DataState query={assignmentQuery} />;

  const isOnline = profile.availability === 'Available';
  const handleToggleOnline = async () => {
    const next = isOnline ? 'Unavailable' : 'Available';
    try {
      await setAvailability(next).unwrap();
      showToast(`Status set to ${next === 'Available' ? 'Online' : 'Offline'}.`, 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const selected = assignments.find((a) => a.id === selectedId) || null;

  const columns = [
    {
      key: 'reference',
      header: 'Booking ref',
      render: (r) => <span className="font-semibold text-navy">{r.reference}</span>,
    },
    { key: 'vehicle', header: 'Vehicle', render: (r) => r.vehicle?.name || '—' },
    { key: 'dates', header: 'Start – End', render: (r) => `${r.pickupDate} – ${r.returnDate}` },
    { key: 'pickupLocation', header: 'Pickup' },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <BookingStatus status={r.status} />,
    },
    {
      key: 'view',
      header: 'View',
      render: (r) => (
        <Button size="sm" variant="secondary" onClick={() => setSelectedId(r.id)}>
          Details
        </Button>
      ),
    },
  ];

  return (
    <PageTransition className="space-y-5">
      <PageHeader
        title="Assigned Rentals"
        description="Upcoming and active weekly rentals assigned to you."
        action={
          <button
            type="button"
            onClick={handleToggleOnline}
            className={`inline-flex items-center gap-2.5 h-10 px-3.5 rounded-full border text-xs font-semibold transition-colors cursor-pointer ${
              isOnline
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                : 'bg-surface border-border-warm text-slate-muted hover:text-obsidian'
            }`}
            aria-pressed={isOnline}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                isOnline ? 'bg-emerald-600' : 'bg-slate-400'
              }`}
            />
            <span>{isOnline ? 'Online' : 'Offline'}</span>
            <span
              className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                isOnline ? 'bg-emerald-600' : 'bg-slate-300'
              }`}
            >
              <span
                className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                  isOnline ? 'translate-x-4' : 'translate-x-1'
                }`}
              />
            </span>
          </button>
        }
      />

      <DataTable
        columns={columns}
        data={assignments}
        onRowClick={(r) => setSelectedId(r.id)}
        emptyMessage="No upcoming or active rentals assigned."
      />

      {selected && (
        <div
          ref={detailsRef}
          className="rounded-xl border border-border-warm bg-surface p-5 space-y-4 scroll-mt-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-warm pb-3">
            <h2 className="text-base font-semibold text-navy">
              Rental Details — {selected.reference}
            </h2>
            <div className="flex items-center gap-2">
              <BookingStatus status={selected.status} />
              <Button size="sm" variant="secondary" onClick={() => setSelectedId(null)}>
                Close
              </Button>
            </div>
          </div>

          <VehicleSummary vehicle={selected.vehicle} showRate={false} />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-surface-warm p-3.5 rounded-lg border border-border-warm">
            <div>
              <span className="text-slate-muted block">Rental Period</span>
              <span className="font-medium text-charcoal">
                {selected.pickupDate} ({selected.pickupTime}) → {selected.returnDate} ({selected.returnTime})
              </span>
            </div>
            <div>
              <span className="text-slate-muted block">Pickup / Return</span>
              <span className="font-medium text-charcoal">
                {selected.pickupLocation} → {selected.returnLocation}
              </span>
            </div>
            <div>
              <span className="text-slate-muted block">Customer Contact</span>
              <span className="font-medium text-charcoal">
                {selected.customerName
                  ? `${selected.customerName} · ${selected.customerPhone || 'No phone'}`
                  : 'Hidden while your licence is rejected'}
              </span>
            </div>
          </div>
        </div>
      )}
    </PageTransition>
  );
}
