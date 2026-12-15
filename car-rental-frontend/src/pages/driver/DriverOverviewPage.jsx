import { Link } from 'react-router-dom';
import {
  useGetDriverAssignmentsQuery,
  useGetDriverProfileQuery,
} from '../../services/api';
import { DataState } from '../../components/common/DataState';
import { PageHeader } from '../../components/common/PageHeader';
import {
  DriverVerificationStatus,
  StatusBadge,
} from '../../components/common/StatusBadge';
import { VehicleSummary } from '../../components/common/VehicleSummary';
import { Button } from '../../components/common/Button';
import { PageTransition } from '../../components/common/MotionPrimitives';

export function DriverOverviewPage() {
  const profileQuery = useGetDriverProfileQuery();
  const assignmentQuery = useGetDriverAssignmentsQuery();
  const profile = profileQuery.data;
  const assignments = assignmentQuery.data;
  if (!profile) return <DataState query={profileQuery} />;
  if (!assignments) return <DataState query={assignmentQuery} />;
  const nextRental = assignments[0] || null;

  return (
    <PageTransition className="space-y-5">
      <PageHeader
        title={`Welcome, ${profile.name}`}
        description="Your current verification status, availability, and next assigned rental."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div className="rounded-xl border border-border-warm bg-surface p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-muted">Verification Status</p>
            <p className="text-sm font-semibold text-navy mt-1">Driving Licence</p>
          </div>
          <DriverVerificationStatus status={profile.verificationStatus} />
        </div>

        <div className="rounded-xl border border-border-warm bg-surface p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-muted">Availability</p>
            <p className="text-sm font-semibold text-navy mt-1">Assignment Readiness</p>
          </div>
          <StatusBadge status={profile.effectiveAvailability} />
        </div>
      </div>

      <div className="rounded-xl border border-border-warm bg-surface p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-navy">Next Assigned Rental</h2>
          <Link to="/driver/rentals">
            <Button size="sm" variant="secondary">
              View Details
            </Button>
          </Link>
        </div>

        {nextRental ? (
          <div className="space-y-3">
            <VehicleSummary vehicle={nextRental.vehicle} showRate={false} />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs bg-surface-warm p-3 rounded-lg border border-border-warm">
              <div>
                <span className="text-slate-muted block">Booking Ref</span>
                <span className="font-semibold text-navy">{nextRental.reference}</span>
              </div>
              <div>
                <span className="text-slate-muted block">Dates</span>
                <span className="font-medium text-charcoal">
                  {nextRental.pickupDate} – {nextRental.returnDate}
                </span>
              </div>
              <div>
                <span className="text-slate-muted block">Pickup Location</span>
                <span className="font-medium text-charcoal">{nextRental.pickupLocation}</span>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-muted">
            No upcoming or active rentals are currently assigned to you.
          </p>
        )}
      </div>
    </PageTransition>
  );
}
