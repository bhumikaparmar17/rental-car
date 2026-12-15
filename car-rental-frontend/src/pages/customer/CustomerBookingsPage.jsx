import { Link, useNavigate } from 'react-router-dom';
import {
  useGetCustomerBookingsQuery,
} from '../../services/api';
import { DataState } from '../../components/common/DataState';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/common/DataTable';
import { BookingStatus, PaymentStatusBadge } from '../../components/common/StatusBadge';
import { Button } from '../../components/common/Button';
import { PageTransition } from '../../components/common/MotionPrimitives';

export function CustomerBookingsPage() {
  const navigate = useNavigate();
  const query = useGetCustomerBookingsQuery();

  const columns = [
    {
      key: 'reference',
      header: 'Booking ref',
      render: (r) => <span className="font-semibold text-obsidian">{r.reference}</span>,
    },
    { key: 'vehicle', header: 'Vehicle', render: (r) => r.vehicle?.name || '—' },
    {
      key: 'dates',
      header: 'Rental dates',
      render: (r) => `${r.pickupDate} – ${r.returnDate}`,
    },
    {
      key: 'weeks',
      header: 'Duration',
      render: (r) => `${r.weeks} ${r.weeks === 1 ? 'week' : 'weeks'}`,
    },
    {
      key: 'totalAmount',
      header: 'Amount',
      render: (r) => <span className="font-medium">${r.totalAmount}</span>,
    },
    {
      key: 'paymentStatus',
      header: 'Payment',
      render: (r) => <PaymentStatusBadge status={r.paymentStatus} />,
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <BookingStatus status={r.status} />,
    },
    {
      key: 'view',
      header: 'Details',
      render: (r) => (
        <Link to={`/customer/bookings/${r.id}`}>
          <Button size="sm" variant="secondary">
            Open
          </Button>
        </Link>
      ),
    },
  ];

  return (
    <PageTransition className="space-y-4">
      <PageHeader
        title="My Bookings"
        description="Current, upcoming, and completed weekly rentals."
        action={
          <Link to="/customer/cars">
            <Button variant="gold" size="sm">
              Book New Car
            </Button>
          </Link>
        }
      />

      {!query.data || query.error ? (
        <DataState query={query} />
      ) : (
        <DataTable
          columns={columns}
          data={query.data}
          onRowClick={(row) => navigate(`/customer/bookings/${row.id}`)}
          emptyMessage="You have no bookings yet."
        />
      )}
    </PageTransition>
  );
}
