import { rentalService } from '../../services/rentalService';
import { useRentalSync } from '../../services/useRentalSync';
import { useToast } from '../../app/ToastContext';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Button } from '../../components/common/Button';
import { PageTransition } from '../../components/common/MotionPrimitives';

export function DriverAvailabilityPage() {
  useRentalSync();
  const { showToast } = useToast();
  const profile = rentalService.getDriverProfile();

  const nextAvailability =
    profile.availability === 'Available' ? 'Unavailable' : 'Available';

  const handleToggle = () => {
    rentalService.setDriverAvailability(nextAvailability);
    showToast(`Availability set to ${nextAvailability}.`, 'info');
  };

  return (
    <PageTransition className="space-y-5">
      <PageHeader
        title="My Availability"
        description="Manage whether you are open for new weekly rental assignments."
      />

      <div className="max-w-xl rounded-xl border border-border-warm bg-surface p-5 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-muted">Manual Availability</p>
            <div className="mt-1 flex items-center gap-2">
              <StatusBadge status={profile.availability} />
              {profile.hasActiveAssignment && (
                <StatusBadge status="Assigned" />
              )}
            </div>
          </div>
          <Button onClick={handleToggle} variant="primary">
            {profile.availability === 'Available' ? 'Logout' : 'Login'}
          </Button>
        </div>

        <p className="text-xs text-slate-muted bg-surface-warm border border-border-warm rounded-lg p-3 leading-relaxed">
          Note: Assigned rental dates remain blocked from new assignments. A driver with an overlapping assignment cannot be assigned to another booking for that period.
        </p>
      </div>
    </PageTransition>
  );
}
