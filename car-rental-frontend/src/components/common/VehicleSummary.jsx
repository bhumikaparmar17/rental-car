import { VehicleSpecs } from './VehicleSpecs';

// Shared across Customer Car Details, Admin Booking Details, and Driver Assigned Rentals
export function VehicleSummary({ vehicle, showRate = true, compact = false }) {
  if (!vehicle) {
    return <p className="text-sm text-slate-muted">Vehicle information unavailable.</p>;
  }

  return (
    <div className="flex items-start gap-3.5">
      <div
        className={`${
          compact ? 'w-20' : 'w-28'
        } aspect-[16/10] rounded-lg border border-border-warm bg-[#ECEAE3] overflow-hidden shrink-0`}
      >
        <img
          src={vehicle.image}
          alt={vehicle.name}
          className="w-full h-full object-cover"
        />
      </div>
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-sm font-semibold text-obsidian truncate">{vehicle.name}</h4>
          {showRate && (
            <span className="text-xs font-semibold text-gold-dark whitespace-nowrap">
              ${vehicle.weeklyRate}/wk
            </span>
          )}
        </div>
        <p className="text-xs text-slate-muted">
          {vehicle.model} · Reg: {vehicle.registration}
        </p>
        <VehicleSpecs vehicle={vehicle} compact />
      </div>
    </div>
  );
}
