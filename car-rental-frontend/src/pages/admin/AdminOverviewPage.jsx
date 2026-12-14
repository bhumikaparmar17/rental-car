import { Link, useNavigate } from 'react-router-dom';
import { rentalService } from '../../services/rentalService';
import { useRentalSync } from '../../services/useRentalSync';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/common/DataTable';
import {
  BookingStatus,
  DriverVerificationStatus,
  PaymentStatusBadge,
} from '../../components/common/StatusBadge';
import { PageTransition } from '../../components/common/MotionPrimitives';

export function AdminOverviewPage() {
  useRentalSync();
  const navigate = useNavigate();

  const activeCars = rentalService.getVehicles({ onlyActive: true }).length;
  const allBookings = rentalService.getBookings();
  const upcomingBookings = allBookings.filter(
    (b) => b.status === 'Pending' || b.status === 'Confirmed' || b.status === 'Active'
  ).length;
  const needsReviewDrivers = rentalService.getDrivers({
    verificationStatus: 'Pending Review',
  });
  const bookingsAwaitingAction = allBookings.filter(
    (b) => b.status === 'Pending' || !b.assignedDriverId
  ).length;
  const availableDrivers = rentalService
    .getDrivers({ verificationStatus: 'Verified', availability: 'Available' })
    .length;

  const metrics = [
    { label: 'Active Cars', value: activeCars },
    { label: 'Upcoming Bookings', value: upcomingBookings },
    { label: 'Needs Review', value: needsReviewDrivers.length + bookingsAwaitingAction },
    { label: 'Available Drivers', value: availableDrivers },
  ];

  const recentColumns = [
    {
      key: 'reference',
      header: 'Ref',
      render: (r) => <span className="font-semibold text-navy">{r.reference}</span>,
    },
    { key: 'customerName', header: 'Customer' },
    { key: 'vehicle', header: 'Vehicle', render: (r) => r.vehicle?.name || '—' },
    { key: 'dates', header: 'Dates', render: (r) => `${r.pickupDate} – ${r.returnDate}` },
    {
      key: 'paymentStatus',
      header: 'Payment',
      render: (r) => <PaymentStatusBadge status={r.paymentStatus} />,
    },
    {
      key: 'status',
      header: 'Booking status',
      render: (r) => <BookingStatus status={r.status} />,
    },
  ];

  return (
    <PageTransition className="space-y-5">
      <PageHeader
        title="Overview"
        description="Compact operational summary of fleet, bookings, and driver readiness."
      />

      {/* 4 compact equal-height metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {metrics.map((m) => (
          <div
            key={m.label}
            className="rounded-xl border border-border-warm bg-surface px-4 py-3.5 flex flex-col justify-between h-24"
          >
            <span className="text-xs font-medium text-slate-muted">{m.label}</span>
            <span className="text-2xl font-semibold text-navy">{m.value}</span>
          </div>
        ))}
      </div>

      {/* Recent Bookings */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-navy">Recent Bookings</h2>
          <Link to="/admin/bookings" className="text-xs font-medium text-gold-dark hover:text-navy">
            View all →
          </Link>
        </div>
        <DataTable
          columns={recentColumns}
          data={allBookings.slice(0, 5)}
          onRowClick={(row) => navigate(`/admin/bookings/${row.id}`)}
        />
      </div>

      {/* Driver items needing review (only shown if any) */}
      {needsReviewDrivers.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-navy">Driver Items Needing Review</h2>
            <Link to="/admin/drivers" className="text-xs font-medium text-gold-dark hover:text-navy">
              Review in Drivers →
            </Link>
          </div>
          <div className="rounded-xl border border-border-warm bg-surface divide-y divide-border-warm">
            {needsReviewDrivers.map((d) => (
              <div
                key={d.id}
                className="px-4 py-3 flex items-center justify-between gap-3 text-sm"
              >
                <div>
                  <span className="font-semibold text-navy">{d.name}</span>
                  <span className="text-xs text-slate-muted ml-2">
                    Licence: {d.licenceNumber || 'Not provided'}
                  </span>
                </div>
                <DriverVerificationStatus status={d.verificationStatus} />
              </div>
            ))}
          </div>
        </div>
      )}
    </PageTransition>
  );
}
