import { Link, useNavigate } from 'react-router-dom';
import {
  useGetAdminVehiclesQuery,
  useGetBookingsQuery,
  useGetDriversQuery,
  useGetPaymentsQuery,
} from '../../services/api';
import { DataState } from '../../components/common/DataState';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/common/DataTable';
import {
  BookingStatus,
  DriverVerificationStatus,
  PaymentStatusBadge,
} from '../../components/common/StatusBadge';
import { PageTransition } from '../../components/common/MotionPrimitives';

export function AdminOverviewPage() {
  const navigate = useNavigate();
  const queries = [
    useGetAdminVehiclesQuery({}),
    useGetBookingsQuery({}),
    useGetDriversQuery({}),
    useGetPaymentsQuery({}),
  ];
  const waiting = queries.find((query) => !query.data);
  if (waiting) return <DataState query={waiting} />;

  const [vehicles, allBookings, drivers, payments] = queries.map((query) => query.data);
  const activeCars = vehicles.filter((v) => v.active).length;
  const upcomingBookings = allBookings.filter(
    (b) => b.status === 'Pending' || b.status === 'Confirmed' || b.status === 'Active'
  ).length;
  const needsReviewDrivers = drivers.filter((d) => d.verificationStatus === 'Pending Review');
  // Finished and cancelled bookings need no driver
  const bookingsAwaitingAction = allBookings.filter(
    (b) => b.status === 'Pending' || (b.status === 'Confirmed' && !b.assignedDriverId)
  ).length;
  const availableDrivers = drivers.filter(
    (d) => d.verificationStatus === 'Verified' && d.effectiveAvailability === 'Available'
  ).length;

  // A driver can be online but not counted yet, because the licence is not verified
  const onlineNotVerified = drivers.filter(
    (d) => d.availability === 'Available' && d.verificationStatus !== 'Verified'
  ).length;

  const paymentTotal = (status) =>
    payments.filter((p) => p.status === status).reduce((sum, p) => sum + p.amount, 0);
  const paymentCount = (status) => payments.filter((p) => p.status === status).length;

  const statistics = [
    {
      title: 'Fleet and bookings',
      rows: [
        ['Total vehicles', vehicles.length],
        ['Total bookings', allBookings.length],
        ...['Pending', 'Confirmed', 'Active', 'Completed', 'Cancelled'].map((status) => [
          `${status} bookings`,
          allBookings.filter((b) => b.status === status).length,
        ]),
      ],
    },
    {
      title: 'Demo payments',
      rows: [
        ['Revenue (paid)', `$${paymentTotal('Paid (Demo)').toLocaleString('en-US')}`],
        ['Refunded', `$${paymentTotal('Refunded (Demo)').toLocaleString('en-US')}`],
        ['Paid payments', paymentCount('Paid (Demo)')],
        ['Pending payments', paymentCount('Pending')],
        ['Failed payments', paymentCount('Failed (Demo)')],
        ['Refunded payments', paymentCount('Refunded (Demo)')],
      ],
    },
  ];

  const metrics = [
    { label: 'Active Cars', value: activeCars },
    { label: 'Upcoming Bookings', value: upcomingBookings },
    { label: 'Needs Review', value: needsReviewDrivers.length + bookingsAwaitingAction },
    {
      label: 'Available Drivers',
      value: availableDrivers,
      hint: onlineNotVerified ? `${onlineNotVerified} online, licence not verified` : '',
    },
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
            <span className="text-2xl font-semibold text-navy">
              {m.value}
              {m.hint && <span className="ml-2 text-xs font-normal text-amber-800">{m.hint}</span>}
            </span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        {statistics.map((group) => (
          <div key={group.title} className="rounded-xl border border-border-warm bg-surface p-4">
            <h2 className="text-base font-semibold text-navy mb-2">{group.title}</h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-sm">
              {group.rows.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-2">
                  <dt className="text-slate-muted">{label}</dt>
                  <dd className="font-semibold text-navy">{value}</dd>
                </div>
              ))}
            </dl>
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
