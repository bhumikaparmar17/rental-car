import { rentalService } from '../../services/rentalService';
import { useRentalSync } from '../../services/useRentalSync';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/common/DataTable';
import { BookingStatus } from '../../components/common/StatusBadge';
import { PageTransition } from '../../components/common/MotionPrimitives';

export function DriverHistoryPage() {
  useRentalSync();
  const history = rentalService.getDriverHistory();

  const columns = [
    {
      key: 'reference',
      header: 'Booking ref',
      render: (r) => <span className="font-semibold text-navy">{r.reference}</span>,
    },
    { key: 'vehicle', header: 'Vehicle', render: (r) => r.vehicle?.name || '—' },
    {
      key: 'dates',
      header: 'Rental dates',
      render: (r) => `${r.pickupDate} – ${r.returnDate}`,
    },
    { key: 'pickupLocation', header: 'Pickup' },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <BookingStatus status={r.status} />,
    },
  ];

  return (
    <PageTransition className="space-y-4">
      <PageHeader
        title="Rental History"
        description="Completed weekly rental assignments."
      />

      <DataTable
        columns={columns}
        data={history}
        emptyMessage="No completed rentals in your history yet."
      />
    </PageTransition>
  );
}
