import { Link } from 'react-router-dom';
import { Activity, CalendarClock, ShieldCheck } from 'lucide-react';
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
import { StatCard } from '../../components/common/StatCard';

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
        <StatCard
          label="Verification Status"
          title="Driving Licence"
          icon={ShieldCheck}
          variant="cream"
          badge={<DriverVerificationStatus status={profile.verificationStatus} />}
        />

        <StatCard
          label="Availability"
          title="Assignment Readiness"
          icon={Activity}
          variant="white"
          badge={<StatusBadge status={profile.effectiveAvailability} />}
        />
      </div>

      <div className="rounded-2xl border border-[#E4E7EC] bg-white shadow-[0_1px_3px_rgba(16,38,58,0.04)] p-5 sm:p-6 space-y-4 transition-shadow duration-200 hover:shadow-[0_6px_18px_rgba(16,38,58,0.06)]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span
              className="w-7 h-7 rounded-lg bg-[#FAF6EC] border border-[#E6DAC0] text-[#A8873E] flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <CalendarClock className="w-3.5 h-3.5" strokeWidth={1.9} />
            </span>
            <h2 className="text-base font-semibold text-[#10263A]">Next Assigned Rental</h2>
          </div>
          <Link to="/driver/rentals">
            <Button size="sm" variant="secondary">
              View Details
            </Button>
          </Link>
        </div>

        {nextRental ? (
          <div className="space-y-3.5">
            <VehicleSummary vehicle={nextRental.vehicle} showRate={false} />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-[#F7F9FB] p-3.5 rounded-xl border border-[#DCE3EA]">
              <div>
                <span className="text-[#526273] block mb-0.5">Booking Ref</span>
                <span className="font-semibold text-[#10263A]">{nextRental.reference}</span>
              </div>
              <div>
                <span className="text-[#526273] block mb-0.5">Dates</span>
                <span className="font-medium text-[#10263A]">
                  {nextRental.pickupDate} – {nextRental.returnDate}
                </span>
              </div>
              <div>
                <span className="text-[#526273] block mb-0.5">Pickup Location</span>
                <span className="font-medium text-[#10263A]">{nextRental.pickupLocation}</span>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-sm text-[#526273]">
            No upcoming or active rentals are currently assigned to you.
          </p>
        )}
      </div>
    </PageTransition>
  );
}
