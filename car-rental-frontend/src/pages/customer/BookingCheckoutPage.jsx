import { useState } from 'react';
import { Link, Navigate, useLocation, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useSelector } from 'react-redux';
import {
  useCreateBookingMutation,
  useGetLocationsQuery,
  useGetVehicleQuery,
} from '../../services/api';
import { selectProfile, selectSession } from '../../services/authSlice';
import { recordOf } from '../../utils/queryState';
import { calculateWeeklyQuote } from '../../utils/quote';
import { DataState } from '../../components/common/DataState';
import { localDate } from '../../utils/dates';
import { useToast } from '../../app/ToastContext';
import { VehicleSummary } from '../../components/common/VehicleSummary';
import { PaymentStatusBadge } from '../../components/common/StatusBadge';
import { Button } from '../../components/common/Button';
import { FormField, inputClassName } from '../../components/common/FormField';
import { EmptyState } from '../../components/common/EmptyState';
import { PageTransition } from '../../components/common/MotionPrimitives';

export function BookingCheckoutPage() {
  const { carId } = useParams();
  const location = useLocation();
  const vehicleQuery = useGetVehicleQuery(carId);
  const locationQuery = useGetLocationsQuery();
  const session = useSelector(selectSession);

  if (session.role !== 'customer') {
    return (
      <Navigate
        to="/login"
        state={{ from: `${location.pathname}${location.search}` }}
        replace
      />
    );
  }

  const vehicle = recordOf(vehicleQuery);
  if (vehicle === undefined) return <DataState query={vehicleQuery} />;
  if (!vehicle) {
    return (
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8">
        <EmptyState
          title="Vehicle not found"
          action={
            <Link to={location.pathname.startsWith('/customer') ? '/customer/cars' : '/cars'}>
              <Button size="sm">Browse Cars</Button>
            </Link>
          }
        />
      </div>
    );
  }
  if (!locationQuery.data) return <DataState query={locationQuery} />;

  return <CheckoutForm key={vehicle.id} vehicle={vehicle} locations={locationQuery.data} />;
}

function CheckoutForm({ vehicle, locations }) {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const { showToast } = useToast();
  const startLocation =
    [searchParams.get('location'), vehicle.location].find((name) =>
      locations.some((item) => item.name === name)
    ) || locations[0]?.name || '';

  const customer = useSelector(selectProfile);

  const [fullName, setFullName] = useState(customer?.name || '');
  const [email, setEmail] = useState(customer?.email || '');
  const [phone, setPhone] = useState(customer?.phone || '');
  const [pickupLocation, setPickupLocation] = useState(startLocation);
  const [returnLocation, setReturnLocation] = useState(startLocation);
  const [pickupDate, setPickupDate] = useState(searchParams.get('pickupDate') || localDate(1));
  const [pickupTime, setPickupTime] = useState('09:00');
  const [returnDate, setReturnDate] = useState(searchParams.get('returnDate') || localDate(8));
  const [returnTime, setReturnTime] = useState('09:00');
  const [paymentMethod, setPaymentMethod] = useState('Demo Card •••• 4242');
  const [paymentOutcome, setPaymentOutcome] = useState('success');
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [bookingError, setBookingError] = useState('');
  const [createBooking, { isLoading: submitting }] = useCreateBookingMutation();

  const quote = calculateWeeklyQuote(pickupDate, returnDate, vehicle.weeklyRate);

  const locationId = (name) => locations.find((item) => item.name === name)?.id;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBookingError('');
    try {
      const booking = await createBooking({
        vehicleId: vehicle.id,
        fullName,
        email,
        phone,
        pickupLocationId: locationId(pickupLocation),
        returnLocationId: locationId(returnLocation),
        pickupDate,
        pickupTime,
        returnDate,
        returnTime,
        paymentMethod,
        paymentOutcome,
      }).unwrap();
      setConfirmedBooking(booking);
      showToast(`Demo booking ${booking.reference} created.`, 'success');
    } catch (err) {
      const msg = err.message || 'Unable to create booking.';
      setBookingError(msg);
      showToast(msg, 'error');
    }
  };

  if (confirmedBooking) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 page-enter">
        <div className="rounded-xl border border-border-warm bg-surface p-6 space-y-4">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-7 h-7 text-emerald-600 shrink-0" />
            <div>
              <h1 className="text-xl font-semibold text-navy">
                Demo Booking Submitted — {confirmedBooking.reference}
              </h1>
              <p className="text-xs text-slate-muted">
                Demo payment only. No real payment was collected.
              </p>
            </div>
          </div>

          <div className="rounded-lg bg-surface-warm border border-border-warm p-4 space-y-2 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-slate-muted shrink-0">Vehicle</span>
              <span className="font-medium text-navy text-right">{vehicle.name}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-muted shrink-0">Dates</span>
              <span className="text-right">
                {confirmedBooking.pickupDate} to {confirmedBooking.returnDate}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-muted shrink-0">Total</span>
              <span className="font-semibold text-navy text-right">${confirmedBooking.totalAmount}</span>
            </div>
            <div className="flex justify-between items-center gap-4">
              <span className="text-slate-muted shrink-0">Payment Status</span>
              <PaymentStatusBadge status={confirmedBooking.paymentStatus} />
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/customer/bookings">
              <Button variant="primary">View in My Bookings</Button>
            </Link>
            <Link to="/customer/cars">
              <Button variant="secondary">Browse More Cars</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const inCustomerPortal = location.pathname.startsWith('/customer');
  const backToCarUrl = `${inCustomerPortal ? '/customer/cars' : '/cars'}/${vehicle.id}`;

  return (
    <PageTransition className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6">
      <div className="flex items-center gap-3 mb-5">
        <Link
          to={backToCarUrl}
          aria-label="Back to Car Details"
          className="h-9 w-9 rounded-lg border border-border-warm bg-surface flex items-center justify-center text-charcoal hover:border-gold/70 hover:text-obsidian transition-colors shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-obsidian">
          Booking & Demo Checkout
        </h1>
      </div>

      {bookingError && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
          {bookingError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Booking Details (no driver licence requested for company-assigned driver model) */}
        <div className="lg:col-span-7 space-y-5">
          <div className="rounded-xl border border-border-warm bg-surface p-5 space-y-4">
            <h2 className="text-base font-semibold text-navy">Booking Details</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <FormField label="Full name" className="sm:col-span-2">
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className={inputClassName}
                  required
                />
              </FormField>

              <FormField label="Email">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputClassName}
                  required
                />
              </FormField>

              <FormField label="Phone">
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={inputClassName}
                  required
                />
              </FormField>

              <FormField label="Pickup location">
                <select
                  value={pickupLocation}
                  onChange={(e) => setPickupLocation(e.target.value)}
                  className={inputClassName}
                >
                  {locations.map((loc) => (
                    <option key={loc.id} value={loc.name}>
                      {loc.name}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField label="Return location">
                <select
                  value={returnLocation}
                  onChange={(e) => setReturnLocation(e.target.value)}
                  className={inputClassName}
                >
                  {locations.map((loc) => (
                    <option key={loc.id} value={loc.name}>
                      {loc.name}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField label="Pickup date">
                <input
                  type="date"
                  value={pickupDate}
                  min={localDate()}
                  onChange={(e) => setPickupDate(e.target.value)}
                  className={inputClassName}
                  required
                />
              </FormField>

              <FormField label="Pickup time">
                <input
                  type="time"
                  value={pickupTime}
                  onChange={(e) => setPickupTime(e.target.value)}
                  className={inputClassName}
                  required
                />
              </FormField>

              <FormField label="Return date">
                <input
                  type="date"
                  value={returnDate}
                  min={pickupDate}
                  onChange={(e) => setReturnDate(e.target.value)}
                  className={inputClassName}
                  required
                />
              </FormField>

              <FormField label="Return time">
                <input
                  type="time"
                  value={returnTime}
                  onChange={(e) => setReturnTime(e.target.value)}
                  className={inputClassName}
                  required
                />
              </FormField>
            </div>
          </div>

          <div className="rounded-xl border border-border-warm bg-surface p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-navy">Demo Payment</h2>
              <span className="text-xs px-2 py-0.5 rounded bg-gold-soft text-gold-dark font-medium">
                Simulated Payment
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <FormField label="Payment method">
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className={inputClassName}
                >
                  <option value="Demo Card •••• 4242">Demo Card •••• 4242</option>
                  <option value="Demo Bank Transfer">Demo Bank Transfer</option>
                </select>
              </FormField>

              <FormField label="Simulated payment result">
                <select
                  value={paymentOutcome}
                  onChange={(e) => setPaymentOutcome(e.target.value)}
                  className={inputClassName}
                >
                  <option value="success">Simulate Success — Paid (Demo)</option>
                  <option value="failed">Simulate Failure — Failed (Demo)</option>
                </select>
              </FormField>
            </div>

            <Button type="submit" variant="gold" size="lg" loading={submitting} className="w-full sm:w-auto">
              Confirm Demo Booking
            </Button>
          </div>
        </div>

        {/* Right: Booking Summary */}
        <aside className="lg:col-span-5 rounded-xl border border-border-warm bg-surface p-5 space-y-4">
          <h2 className="text-base font-semibold text-navy">Booking Summary</h2>
          <VehicleSummary vehicle={vehicle} />

          <div className="border-t border-border-warm pt-3 space-y-2 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-slate-muted shrink-0">Pickup</span>
              <span className="text-right">
                {pickupDate} · {pickupTime}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-muted shrink-0">Return</span>
              <span className="text-right">
                {returnDate} · {returnTime}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-muted shrink-0">Rental duration</span>
              <span className="text-right">
                {quote.rentalDays} days ({quote.weeks} {quote.weeks === 1 ? 'week' : 'weeks'})
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-muted shrink-0">Weekly rate</span>
              <span className="text-right">${quote.weeklyRate} / week</span>
            </div>
            <div className="flex justify-between gap-4 pt-2 border-t border-border-warm text-base font-semibold text-navy">
              <span>Total (Demo)</span>
              <span>${quote.total}</span>
            </div>
          </div>

          <p className="text-xs text-slate-muted bg-surface-warm p-2.5 rounded-lg border border-border-warm">
            Weekly pricing rule: ceil(days / 7) × weekly rate; the final amount is confirmed by the server. A company-verified driver is assigned after booking review.
          </p>
        </aside>
      </form>
    </PageTransition>
  );
}
