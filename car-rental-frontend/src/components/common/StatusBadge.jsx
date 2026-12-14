const VARIANT_MAP = {
  // Green (verified / success)
  Verified: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Available: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Paid (Demo)': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Active: 'bg-sky-50 text-sky-700 border-sky-200',
  Assigned: 'bg-sky-50 text-sky-700 border-sky-200',

  // Amber (pending / review)
  Pending: 'bg-amber-50 text-amber-800 border-amber-200',
  'Pending Review': 'bg-amber-50 text-amber-800 border-amber-200',
  'Resubmission Required': 'bg-amber-50 text-amber-800 border-amber-200',
  'Refunded (Demo)': 'bg-amber-50 text-amber-800 border-amber-200',

  // Red (rejected / failed / cancelled)
  Rejected: 'bg-red-50 text-red-700 border-red-200',
  'Failed (Demo)': 'bg-red-50 text-red-700 border-red-200',
  Cancelled: 'bg-red-50 text-red-700 border-red-200',
  Expired: 'bg-red-50 text-red-700 border-red-200',

  // Neutral / Inactive
  Unavailable: 'bg-slate-100 text-slate-600 border-slate-200',
  'Not Submitted': 'bg-slate-100 text-slate-600 border-slate-200',
  Inactive: 'bg-slate-100 text-slate-600 border-slate-200',
};

export function StatusBadge({ status, className = '' }) {
  const style = VARIANT_MAP[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border whitespace-nowrap ${style} ${className}`}
    >
      {status}
    </span>
  );
}

export function BookingStatus({ status, className }) {
  return <StatusBadge status={status} className={className} />;
}

export function PaymentStatusBadge({ status, className }) {
  return <StatusBadge status={status} className={className} />;
}

export function DriverVerificationStatus({ status, className }) {
  return <StatusBadge status={status} className={className} />;
}

export function DriverAvailabilityStatus({ status, className }) {
  return <StatusBadge status={status} className={className} />;
}
