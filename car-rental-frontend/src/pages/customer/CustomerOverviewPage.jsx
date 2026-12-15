import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { CalendarCheck2, CalendarClock, CarFront, History } from 'lucide-react';
import {
  useGetCustomerBookingsQuery,
} from '../../services/api';
import { selectProfile } from '../../services/authSlice';
import { DataState } from '../../components/common/DataState';
import { PageHeader } from '../../components/common/PageHeader';
import { VehicleSummary } from '../../components/common/VehicleSummary';
import { BookingStatus, PaymentStatusBadge } from '../../components/common/StatusBadge';
import { Button } from '../../components/common/Button';
import { PageTransition } from '../../components/common/MotionPrimitives';
import { StatCard } from '../../components/common/StatCard';

export function CustomerOverviewPage() {
  const customer = useSelector(selectProfile);
  const query = useGetCustomerBookingsQuery();
  if (!query.data) return <DataState query={query} />;
  const bookings = query.data;

  const activeBookings = bookings.filter((b) => b.status === 'Active');
  const upcomingBookings = bookings.filter(
    (b) => b.status === 'Pending' || b.status === 'Confirmed'
  );
  const historyBookings = bookings.filter(
    (b) => b.status === 'Completed' || b.status === 'Cancelled'
  );

  const featuredBooking = activeBookings[0] || upcomingBookings[0] || null;

  const summaryCards = [
    { label: 'Active Booking', value: activeBookings.length, icon: CarFront, variant: 'navy' },
    { label: 'Upcoming Booking', value: upcomingBookings.length, icon: CalendarClock, variant: 'cream' },
    { label: 'Booking History', value: historyBookings.length, icon: History, variant: 'white' },
  ];

  return (
    <PageTransition className="space-y-5">
      <PageHeader
        title={`Welcome, ${customer.name}`}
        description="Track your weekly rentals, upcoming trips, and booking history."
        action={
          <Link to="/customer/cars">
            <Button variant="gold" size="sm">
              Browse Cars
            </Button>
          </Link>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        {summaryCards.map((card) => (
          <StatCard
            key={card.label}
            label={card.label}
            value={card.value}
            icon={card.icon}
            variant={card.variant}
          />
        ))}
      </div>

      <div className="rounded-2xl border border-[#E4E7EC] bg-white shadow-[0_1px_3px_rgba(16,38,58,0.04)] p-5 sm:p-6 space-y-4 transition-shadow duration-200 hover:shadow-[0_6px_18px_rgba(16,38,58,0.06)]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span
              className="w-7 h-7 rounded-lg bg-[#FAF6EC] border border-[#E6DAC0] text-[#A8873E] flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <CalendarCheck2 className="w-3.5 h-3.5" strokeWidth={1.9} />
            </span>
            <h2 className="text-base font-semibold text-[#10263A]">
              {activeBookings.length > 0 ? 'Current Active Booking' : 'Next Upcoming Booking'}
            </h2>
          </div>
          <Link to="/customer/bookings">
            <Button size="sm" variant="secondary">
              View All Bookings
            </Button>
          </Link>
        </div>

        {featuredBooking ? (
          <div className="space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ECEFF3] pb-3">
              <span className="text-sm font-semibold text-[#10263A] tracking-tight">
                {featuredBooking.reference}
              </span>
              <div className="flex items-center gap-2">
                <PaymentStatusBadge status={featuredBooking.paymentStatus} />
                <BookingStatus status={featuredBooking.status} />
              </div>
            </div>

            <VehicleSummary vehicle={featuredBooking.vehicle} />

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-[#526273]">
              <span>
                {featuredBooking.pickupDate} → {featuredBooking.returnDate} ({featuredBooking.weeks}{' '}
                {featuredBooking.weeks === 1 ? 'week' : 'weeks'}) · {featuredBooking.pickupLocation}
              </span>
              <Link to={`/customer/bookings/${featuredBooking.id}`}>
                <Button size="sm" variant="primary">
                  Booking Details
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-[#526273]">
              You have no active or upcoming bookings right now.
            </p>
            <Link to="/customer/cars">
              <Button size="sm" variant="primary">
                Find a Car
              </Button>
            </Link>
          </div>
        )}
      </div>
    </PageTransition>
  );
}
