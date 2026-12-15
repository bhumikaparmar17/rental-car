import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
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
    { label: 'Active Booking', value: activeBookings.length },
    { label: 'Upcoming Booking', value: upcomingBookings.length },
    { label: 'Booking History', value: historyBookings.length },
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
          <div
            key={card.label}
            className="rounded-xl border border-border-warm bg-surface px-4 py-3.5 flex flex-col justify-between h-24"
          >
            <span className="text-xs font-medium text-slate-muted">{card.label}</span>
            <span className="text-2xl font-semibold text-obsidian">{card.value}</span>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-border-warm bg-surface p-5 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-obsidian">
            {activeBookings.length > 0 ? 'Current Active Booking' : 'Next Upcoming Booking'}
          </h2>
          <Link to="/customer/bookings">
            <Button size="sm" variant="secondary">
              View All Bookings
            </Button>
          </Link>
        </div>

        {featuredBooking ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-warm pb-2.5">
              <span className="text-sm font-semibold text-obsidian">
                {featuredBooking.reference}
              </span>
              <div className="flex items-center gap-2">
                <PaymentStatusBadge status={featuredBooking.paymentStatus} />
                <BookingStatus status={featuredBooking.status} />
              </div>
            </div>

            <VehicleSummary vehicle={featuredBooking.vehicle} />

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-slate-muted">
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
            <p className="text-sm text-slate-muted">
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
