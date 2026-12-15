import { useState } from 'react';
import {
  useGetPaymentsQuery,
  useUpdatePaymentStatusMutation,
} from '../../services/api';
import { useDebounced } from '../../hooks/useDebounced';
import { DataState } from '../../components/common/DataState';
import { useToast } from '../../app/ToastContext';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/common/DataTable';
import { PaymentStatusBadge } from '../../components/common/StatusBadge';
import { inputClassName } from '../../components/common/FormField';
import { PageTransition } from '../../components/common/MotionPrimitives';

const DEMO_PAYMENT_STATUSES = ['Pending', 'Paid (Demo)', 'Failed (Demo)', 'Refunded (Demo)'];

export function AdminPaymentsPage() {
  const { showToast } = useToast();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const term = useDebounced(search.trim());
  const query = useGetPaymentsQuery({ search: term, status: statusFilter });
  const [updateStatus] = useUpdatePaymentStatusMutation();

  const handleStatusChange = async (paymentId, nextStatus) => {
    try {
      await updateStatus({ id: paymentId, status: nextStatus }).unwrap();
      showToast(`Demo payment status updated to ${nextStatus}.`, 'info');
    } catch (err) {
      showToast(err.message || 'Could not update the payment.', 'error');
    }
  };

  const columns = [
    {
      key: 'bookingRef',
      header: 'Booking ref',
      render: (r) => <span className="font-semibold text-navy">{r.bookingRef}</span>,
    },
    { key: 'customerName', header: 'Customer' },
    { key: 'amount', header: 'Amount', render: (r) => `$${r.amount}` },
    { key: 'method', header: 'Method' },
    { key: 'date', header: 'Date' },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <PaymentStatusBadge status={r.status} />,
    },
    {
      key: 'demoAction',
      header: 'Demo State',
      render: (r) => (
        <select
          aria-label={`Demo payment state for ${r.bookingRef}`}
          value={r.status}
          onChange={(e) => handleStatusChange(r.id, e.target.value)}
          className="h-8 rounded-md border border-border-warm bg-surface-warm px-2 text-xs text-charcoal"
        >
          {DEMO_PAYMENT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      ),
    },
  ];

  return (
    <PageTransition className="space-y-4">
      <PageHeader
        title="Payments"
        description="Demo payment records. No real gateway charges or refunds occur."
      />

      <div className="flex flex-wrap gap-3">
        <input
          type="search"
          placeholder="Search booking ref or customer..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={`${inputClassName} w-full sm:w-64`}
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className={`${inputClassName} w-full sm:w-48`}
        >
          <option value="All">All statuses</option>
          <option value="Paid (Demo)">Paid (Demo)</option>
          <option value="Pending">Pending</option>
          <option value="Failed (Demo)">Failed (Demo)</option>
          <option value="Refunded (Demo)">Refunded (Demo)</option>
        </select>
      </div>

      {!query.data || query.error ? (
        <DataState query={query} />
      ) : (
        <DataTable columns={columns} data={query.data} emptyMessage="No payment records found." />
      )}
    </PageTransition>
  );
}
