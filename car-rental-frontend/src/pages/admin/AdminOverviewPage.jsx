import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CalendarCheck2,
  CarFront,
  CreditCard,
  Users,
} from 'lucide-react';
import {
  useGetAdminVehiclesQuery,
  useGetBookingsQuery,
  useGetDriversQuery,
  useGetPaymentsQuery,
} from '../../services/api';
import { DataState } from '../../components/common/DataState';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/common/DataTable';
import { StatCard } from '../../components/common/StatCard';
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
      icon: CarFront,
      cardClass:
        'bg-white border-[#E4E7EC] shadow-[0_1px_3px_rgba(16,38,58,0.04)]',
      dividerClass: 'border-[#ECEFF3]',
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
      icon: CreditCard,
      cardClass:
        'bg-gradient-to-br from-[#FBF8F1] to-[#F5EFE0]/60 border-[#E6DAC0] shadow-[0_1px_3px_rgba(168,135,62,0.06)]',
      dividerClass: 'border-[#E8DEC5]/80',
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
    { label: 'Active Cars', value: activeCars, icon: CarFront, variant: 'white' },
    { label: 'Upcoming Bookings', value: upcomingBookings, icon: CalendarCheck2, variant: 'cream' },
    {
      label: 'Needs Review',
      value: needsReviewDrivers.length + bookingsAwaitingAction,
      icon: AlertCircle,
      variant: 'slate',
    },
    {
      label: 'Available Drivers',
      value: availableDrivers,
      hint: onlineNotVerified ? `${onlineNotVerified} online, licence not verified` : '',
      icon: Users,
      variant: 'navy',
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
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {metrics.map((m) => (
          <StatCard
            key={m.label}
            label={m.label}
            value={m.value}
            hint={m.hint}
            icon={m.icon}
            variant={m.variant}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        {statistics.map((group) => {
          const GroupIcon = group.icon;
          return (
            <div
              key={group.title}
              className={`rounded-2xl border p-5 transition-shadow duration-200 hover:shadow-[0_6px_18px_rgba(16,38,58,0.06)] ${group.cardClass}`}
            >
              <div className={`flex items-center gap-2.5 pb-3 mb-3 border-b ${group.dividerClass}`}>
                <span
                  className="w-7 h-7 rounded-lg bg-[#FAF6EC] border border-[#E6DAC0] text-[#A8873E] flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <GroupIcon className="w-3.5 h-3.5" strokeWidth={1.9} />
                </span>
                <h2 className="text-base font-semibold text-[#10263A]">{group.title}</h2>
              </div>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
                {group.rows.map(([label, value]) => (
                  <div key={label} className="flex items-center justify-between gap-2 py-0.5">
                    <dt className="text-[#526273]">{label}</dt>
                    <dd className="font-semibold text-[#10263A] tabular-nums">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          );
        })}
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
          <div className="rounded-2xl border border-[#E4E7EC] bg-white shadow-[0_1px_3px_rgba(16,38,58,0.04)] divide-y divide-[#ECEFF3] overflow-hidden">
            {needsReviewDrivers.map((d) => (
              <div
                key={d.id}
                className="px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 text-sm hover:bg-[#FAF8F4] transition-colors"
              >
                <div>
                  <span className="font-semibold text-[#10263A]">{d.name}</span>
                  <span className="text-xs text-[#526273] ml-2">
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
