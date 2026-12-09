import { rentalService } from '../../services/rentalService';
import { useRentalSync } from '../../services/useRentalSync';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/common/DataTable';
import { PaymentStatusBadge } from '../../components/common/StatusBadge';
import { PageTransition } from '../../components/common/MotionPrimitives';

export function CustomerPaymentsPage() {
  useRentalSync();
  const payments = rentalService.getCustomerPayments();

  const columns = [
    {
      key: 'bookingRef',
      header: 'Booking ref',
      render: (r) => <span className="font-semibold text-obsidian">{r.bookingRef}</span>,
    },
    {
      key: 'amount',
      header: 'Amount',
      render: (r) => <span className="font-medium">${r.amount}</span>,
    },
    { key: 'date', header: 'Payment date' },
    { key: 'method', header: 'Payment method (Demo)' },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <PaymentStatusBadge status={r.status} />,
    },
  ];

  return (
    <PageTransition className="space-y-4">
      <PageHeader
        title="My Payments"
        description="Demo payment history for your weekly rental bookings."
      />

      <DataTable
        columns={columns}
        data={payments}
        emptyMessage="No demo payment records found."
      />
    </PageTransition>
  );
}
