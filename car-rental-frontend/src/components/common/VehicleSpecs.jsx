import { Users, Settings2, Fuel } from 'lucide-react';

export function VehicleSpecs({ vehicle, compact = false }) {
  if (!vehicle) return null;
  return (
    <div className={`flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-muted ${compact ? 'text-xs' : 'text-sm'}`}>
      <span className="inline-flex items-center gap-1">
        <Users className="w-3.5 h-3.5 text-gold-dark" />
        {vehicle.seats} Seats
      </span>
      <span>·</span>
      <span className="inline-flex items-center gap-1">
        <Settings2 className="w-3.5 h-3.5 text-gold-dark" />
        {vehicle.transmission}
      </span>
      {vehicle.fuel && (
        <>
          <span>·</span>
          <span className="inline-flex items-center gap-1">
            <Fuel className="w-3.5 h-3.5 text-gold-dark" />
            {vehicle.fuel}
          </span>
        </>
      )}
    </div>
  );
}
