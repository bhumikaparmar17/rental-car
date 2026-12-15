import { DriverVerificationStatus, StatusBadge } from './StatusBadge';

export function DriverProfile({ driver, showVerification = true, showAvailability = true }) {
  if (!driver) {
    return (
      <p className="text-sm text-slate-muted">No driver assigned yet.</p>
    );
  }

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-lg border border-border-warm bg-surface-warm px-3.5 py-2.5">
      <div>
        <p className="text-sm font-semibold text-navy">{driver.name}</p>
        <p className="text-xs text-slate-muted">
          {driver.phone || 'Phone not available'}
          {driver.licenceNumber ? ` · Licence: ${driver.licenceNumber}` : ''}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        {showVerification && <DriverVerificationStatus status={driver.verificationStatus} />}
        {showAvailability && (
          <StatusBadge status={driver.effectiveAvailability || driver.availability} />
        )}
      </div>
    </div>
  );
}
