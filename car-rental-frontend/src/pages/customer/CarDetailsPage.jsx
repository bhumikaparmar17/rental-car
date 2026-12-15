import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useSelector } from 'react-redux';
import {
  useGetVehicleQuery,
} from '../../services/api';
import { selectSession } from '../../services/authSlice';
import { recordOf } from '../../utils/queryState';
import { calculateWeeklyQuote } from '../../utils/quote';
import { DataState } from '../../components/common/DataState';
import { localDate } from '../../utils/dates';
import { useToast } from '../../app/ToastContext';
import { VehicleSpecs } from '../../components/common/VehicleSpecs';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { inputClassName } from '../../components/common/FormField';
import { PageTransition } from '../../components/common/MotionPrimitives';

export function CarDetailsPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const routeLocation = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const inCustomerPortal = routeLocation.pathname.startsWith('/customer');
  const carsBasePath = inCustomerPortal ? '/customer/cars' : '/cars';
  const bookingBasePath = inCustomerPortal ? '/customer/booking' : '/booking';

  const query = useGetVehicleQuery(id);
  const vehicle = recordOf(query);
  const session = useSelector(selectSession);
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [pickupDate, setPickupDate] = useState(searchParams.get('pickupDate') || localDate(1));
  const [returnDate, setReturnDate] = useState(searchParams.get('returnDate') || localDate(8));

  if (vehicle === undefined) return <DataState query={query} />;

  if (!vehicle) {
    return (
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8">
        <EmptyState
          title="Vehicle not found"
          description="This vehicle may no longer be available."
          action={
            <Link to={carsBasePath}>
              <Button size="sm">Back to Available Cars</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const gallery = vehicle.gallery?.length ? vehicle.gallery : [vehicle.image];
  const quote = calculateWeeklyQuote(pickupDate, returnDate, vehicle.weeklyRate);

  const handleContinue = (e) => {
    e.preventDefault();
    const params = new URLSearchParams({
      pickupDate,
      returnDate,
      location: searchParams.get('location') || vehicle.location,
    });
    const checkoutUrl = `${bookingBasePath}/${vehicle.id}?${params.toString()}`;
    if (session.role !== 'customer') {
      showToast('Please sign in as a Customer to continue booking.', 'info');
      navigate('/login', { state: { from: `/customer/booking/${vehicle.id}?${params.toString()}` } });
      return;
    }
    navigate(checkoutUrl);
  };

  return (
    <PageTransition className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 space-y-6">
      <div className="flex items-center gap-2.5 text-xs text-slate-muted">
        <Link
          to={carsBasePath}
          aria-label="Back to Browse Cars"
          className="h-8 w-8 rounded-lg border border-border-warm bg-surface flex items-center justify-center text-charcoal hover:border-gold/70 hover:text-obsidian transition-colors shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <Link to={carsBasePath} className="hover:text-obsidian">
            Available Cars
          </Link>{' '}
          / <span className="text-charcoal">{vehicle.name}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Gallery */}
        <div className="lg:col-span-7 space-y-3">
          <div className="rounded-xl border border-border-warm bg-[#ECEAE3] overflow-hidden aspect-[16/10]">
            <img
              src={gallery[activeImgIdx]}
              alt={vehicle.name}
              className="w-full h-full object-cover"
            />
          </div>
          {gallery.length > 1 && (
            <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
              {gallery.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImgIdx(idx)}
                  className={`w-24 h-16 shrink-0 rounded-lg border overflow-hidden cursor-pointer transition-all ${
                    idx === activeImgIdx
                      ? 'border-gold ring-2 ring-gold/30'
                      : 'border-border-warm opacity-75 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Summary & Date Selection */}
        <form
          onSubmit={handleContinue}
          className="lg:col-span-5 rounded-xl border border-border-warm bg-surface p-5 space-y-4 h-fit"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gold-dark">
              {vehicle.type} · {vehicle.location}
            </p>
            <h1 className="text-2xl font-semibold text-navy mt-0.5">{vehicle.name}</h1>
            <p className="text-sm text-slate-muted">{vehicle.model}</p>
          </div>

          <VehicleSpecs vehicle={vehicle} />

          <div className="pt-3 border-t border-border-warm flex items-baseline justify-between">
            <div>
              <span className="text-2xl font-semibold text-navy">${vehicle.weeklyRate}</span>
              <span className="text-sm text-slate-muted"> / week</span>
            </div>
            <span className="text-xs text-slate-muted">
              Est. {quote.weeks} {quote.weeks === 1 ? 'week' : 'weeks'} (${quote.total})
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-charcoal">Pickup date</label>
              <input
                type="date"
                value={pickupDate}
                min={localDate()}
                onChange={(e) => setPickupDate(e.target.value)}
                className={inputClassName}
                required
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-charcoal">Return date</label>
              <input
                type="date"
                value={returnDate}
                min={pickupDate}
                onChange={(e) => setReturnDate(e.target.value)}
                className={inputClassName}
                required
              />
            </div>
          </div>

          <Button type="submit" variant="gold" size="lg" className="w-full">
            Continue to Booking
          </Button>
        </form>
      </div>

      {/* Description & Essential Specs */}
      <div className="rounded-xl border border-border-warm bg-surface p-5 space-y-2">
        <h2 className="text-base font-semibold text-navy">Vehicle Overview</h2>
        <p className="text-sm text-slate-muted leading-relaxed">{vehicle.description}</p>
        <div className="pt-2 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="rounded-lg bg-surface-warm p-2.5 border border-border-warm">
            <span className="text-slate-muted block">Registration</span>
            <span className="font-semibold text-navy">{vehicle.registration}</span>
          </div>
          <div className="rounded-lg bg-surface-warm p-2.5 border border-border-warm">
            <span className="text-slate-muted block">Transmission</span>
            <span className="font-semibold text-navy">{vehicle.transmission}</span>
          </div>
          <div className="rounded-lg bg-surface-warm p-2.5 border border-border-warm">
            <span className="text-slate-muted block">Fuel</span>
            <span className="font-semibold text-navy">{vehicle.fuel}</span>
          </div>
          <div className="rounded-lg bg-surface-warm p-2.5 border border-border-warm">
            <span className="text-slate-muted block">Service Model</span>
            <span className="font-semibold text-navy">Company-Assigned Driver</span>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
