import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  useGetBookingsQuery,
} from '../../services/api';
import { useDebounced } from '../../hooks/useDebounced';
import { DataState } from '../../components/common/DataState';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/common/DataTable';
import { BookingStatus, PaymentStatusBadge } from '../../components/common/StatusBadge';
import { Button } from '../../components/common/Button';
import { inputClassName } from '../../components/common/FormField';
import { PageTransition } from '../../components/common/MotionPrimitives';

const STATUS_TABS = ['All', 'Pending', 'Confirmed', 'Active', 'Completed', 'Cancelled'];

export function AdminBookingsPage() {
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');

  const term = useDebounced(search.trim());
  const query = useGetBookingsQuery({ status: statusFilter, search: term });

  const columns = [
    {
      key: 'reference',
      header: 'Ref',
      render: (r) => <span className="font-semibold text-navy">{r.reference}</span>,
    },
    { key: 'customerName', header: 'Customer' },
    { key: 'vehicle', header: 'Car', render: (r) => r.vehicle?.name || '—' },
    {
      key: 'dates',
      header: 'Rental dates',
      render: (r) => `${r.pickupDate} – ${r.returnDate}`,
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
      key: 'actions',
      header: 'View',
      render: (r) => (
        <Link to={`/admin/bookings/${r.id}`}>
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
        title="Bookings"
        description="Manage booking statuses, payment visibility, and driver assignments."
        action={
          <input
            type="search"
            placeholder="Search booking ref, customer, car..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`${inputClassName} w-full sm:w-64`}
          />
        }
      />

      <div className="flex flex-wrap gap-1.5">
        {STATUS_TABS.map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
              statusFilter === s
                ? 'bg-navy text-ivory'
                : 'bg-surface border border-border-warm text-slate-muted hover:text-navy'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {!query.data || query.error ? (
        <DataState query={query} />
      ) : (
        <DataTable columns={columns} data={query.data} emptyMessage="No bookings match your filters." />
      )}
    </PageTransition>
  );
}
