import { useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { CarFront } from 'lucide-react';
import {
  useGetLocationsQuery,
  useGetVehiclesQuery,
  useGetVehicleTypesQuery,
} from '../../services/api';
import { DataState } from '../../components/common/DataState';
import { localDate } from '../../utils/dates';
import { VehicleCard } from '../../components/common/VehicleCard';
import { EmptyState } from '../../components/common/EmptyState';
import { Button } from '../../components/common/Button';
import { inputClassName } from '../../components/common/FormField';
import {
  PageTransition,
  StaggerGrid,
  StaggerItem,
} from '../../components/common/MotionPrimitives';

export function AvailableCarsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const routeLocation = useLocation();
  const detailBasePath = routeLocation.pathname.startsWith('/customer')
    ? '/customer/cars'
    : '/cars';

  const [location, setLocation] = useState(searchParams.get('location') || 'All');
  const [pickupDate, setPickupDate] = useState(searchParams.get('pickupDate') || localDate(1));
  const [returnDate, setReturnDate] = useState(searchParams.get('returnDate') || localDate(8));
  const [vehicleType, setVehicleType] = useState(searchParams.get('type') || 'All');
  const [sortBy, setSortBy] = useState(searchParams.get('sortBy') || 'default');

  const locations = useGetLocationsQuery().data || [];
  const vehicleTypes = useGetVehicleTypesQuery().data || [];
  const query = useGetVehiclesQuery({
    location,
    pickupDate,
    returnDate,
    type: vehicleType,
    sortBy,
  });
  const vehicles = query.data || [];

  const handleUpdateSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (location !== 'All') params.set('location', location);
    if (pickupDate) params.set('pickupDate', pickupDate);
    if (returnDate) params.set('returnDate', returnDate);
    if (vehicleType !== 'All') params.set('type', vehicleType);
    if (sortBy !== 'default') params.set('sortBy', sortBy);
    setSearchParams(params);
  };

  const handleResetFilters = () => {
    setLocation('All');
    setVehicleType('All');
    setSortBy('default');
    setPickupDate('');
    setReturnDate('');
    setSearchParams(new URLSearchParams());
  };

  // With "All locations" the booking starts from the vehicle's own location
  const searchQuery = `?pickupDate=${pickupDate}&returnDate=${returnDate}${
    location === 'All' ? '' : `&location=${encodeURIComponent(location)}`
  }`;

  return (
    <PageTransition className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 space-y-5">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-obsidian">
          Available Cars
        </h1>
        <p className="text-sm text-slate-muted mt-0.5">
          Select a vehicle to view weekly rates and proceed to booking.
        </p>
      </div>

      {/* Compact search & minimal filters */}
      <form
        onSubmit={handleUpdateSearch}
        className="rounded-xl border border-border-warm bg-surface p-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
      >
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-slate-muted">Pickup location</label>
          <select
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className={inputClassName}
          >
            <option value="All">All locations</option>
            {locations.map((loc) => (
              <option key={loc.id} value={loc.name}>
                {loc.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-slate-muted">Pickup date</label>
          <input
            type="date"
            value={pickupDate}
            min={localDate()}
            onChange={(e) => {
              const nextPickup = e.target.value;
              setPickupDate(nextPickup);
              if (returnDate && nextPickup && returnDate < nextPickup) {
                setReturnDate(nextPickup);
              }
            }}
            className={inputClassName}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-slate-muted">Return date</label>
          <input
            type="date"
            value={returnDate}
            min={pickupDate}
            onChange={(e) => setReturnDate(e.target.value)}
            className={inputClassName}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-slate-muted">Vehicle type</label>
          <select
            value={vehicleType}
            onChange={(e) => setVehicleType(e.target.value)}
            className={inputClassName}
          >
            <option value="All">All types</option>
            {/* A type from the page link may not be in the list yet, so keep it selectable */}
            {vehicleType !== 'All' && !vehicleTypes.includes(vehicleType) && (
              <option value={vehicleType}>{vehicleType}</option>
            )}
            {vehicleTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-slate-muted">Sort by</label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className={inputClassName}
          >
            <option value="default">Featured</option>
            <option value="price-asc">Weekly rate: Low to High</option>
            <option value="price-desc">Weekly rate: High to Low</option>
          </select>
        </div>

        <Button type="submit" variant="primary" className="w-full">
          Update Search
        </Button>
      </form>

      {/* Vehicle List */}
      {!query.data || query.error ? (
        <DataState query={query} />
      ) : vehicles.length === 0 ? (
        <EmptyState
          icon={CarFront}
          title="No matching vehicles"
          description="Try selecting a different pickup location or vehicle type."
          action={
            <Button
              variant="secondary"
              size="sm"
              onClick={handleResetFilters}
            >
              Reset Filters
            </Button>
          }
        />
      ) : (
        <StaggerGrid
          immediate
          key={`${location}-${vehicleType}-${sortBy}-${pickupDate}-${returnDate}`}
          className="space-y-3"
        >
          {vehicles.map((vehicle) => (
            <StaggerItem key={vehicle.id}>
              <VehicleCard
                vehicle={vehicle}
                layout="horizontal"
                searchQuery={searchQuery}
                detailBasePath={detailBasePath}
              />
            </StaggerItem>
          ))}
        </StaggerGrid>
      )}
    </PageTransition>
  );
}
