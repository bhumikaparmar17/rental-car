import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { VehicleSpecs } from './VehicleSpecs';
import { Button } from './Button';
import { LUXURY_EASE } from './MotionPrimitives';

export function VehicleCard({
  vehicle,
  layout = 'grid',
  size = 'md',
  searchQuery = '',
  detailBasePath = '/cars',
}) {
  const detailUrl = `${detailBasePath}/${vehicle.id}${searchQuery}`;
  const isLarge = size === 'lg';

  if (layout === 'horizontal') {
    return (
      <motion.div
        whileHover={{ y: -2 }}
        transition={{ duration: 0.2, ease: LUXURY_EASE }}
        className="group flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-border-warm bg-surface p-4 transition-colors duration-200 hover:border-gold/70 hover:shadow-md"
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="w-full sm:w-48 aspect-[16/10] rounded-lg border border-border-warm bg-[#ECEAE3] overflow-hidden shrink-0">
            <img
              src={vehicle.image}
              alt={vehicle.name}
              className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
            />
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gold-dark">
                {vehicle.type}
              </span>
              <span className="text-xs text-slate-muted">· {vehicle.location}</span>
            </div>
            <h3 className="text-base font-semibold text-obsidian">
              {vehicle.name}{' '}
              <span className="font-normal text-slate-muted text-sm">{vehicle.model}</span>
            </h3>
            <VehicleSpecs vehicle={vehicle} compact />
          </div>
        </div>
        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 pt-3 sm:pt-0 border-t sm:border-t-0 border-border-warm shrink-0">
          <div className="text-right">
            <span className="text-lg font-semibold text-obsidian">${vehicle.weeklyRate}</span>
            <span className="text-xs text-slate-muted"> / week</span>
          </div>
          <Link to={detailUrl}>
            <Button size="sm" variant="primary">
              View Details
            </Button>
          </Link>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      whileHover={{ y: isLarge ? -6 : -3 }}
      transition={{ duration: 0.22, ease: LUXURY_EASE }}
      className="group flex flex-col rounded-xl border border-border-warm bg-surface overflow-hidden transition-colors duration-200 hover:border-gold/80 hover:shadow-xl h-full"
    >
      <div
        className={`w-full bg-[#ECEAE3] border-b border-border-warm overflow-hidden ${
          isLarge ? 'aspect-[16/10] min-h-[210px]' : 'aspect-[16/10]'
        }`}
      >
        <img
          src={vehicle.image}
          alt={vehicle.name}
          className={`w-full h-full object-cover transition-transform duration-300 ease-out ${
            isLarge ? 'group-hover:scale-[1.06]' : 'group-hover:scale-[1.04]'
          }`}
        />
      </div>
      <div className={`${isLarge ? 'p-5 gap-4' : 'p-4 gap-3'} flex-1 flex flex-col justify-between`}>
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gold-dark">
            {vehicle.type}
          </p>
          <h3
            className={`${
              isLarge ? 'text-lg' : 'text-base'
            } font-semibold text-obsidian leading-snug`}
          >
            {vehicle.name}
          </h3>
          <VehicleSpecs vehicle={vehicle} compact={!isLarge} />
        </div>
        <div className="flex items-center justify-between pt-3.5 border-t border-border-warm">
          <div>
            <span className={`${isLarge ? 'text-xl' : 'text-base'} font-semibold text-obsidian`}>
              ${vehicle.weeklyRate}
            </span>
            <span className="text-xs text-slate-muted"> / week</span>
          </div>
          <Link to={detailUrl}>
            <Button size={isLarge ? 'md' : 'sm'} variant="secondary">
              View Details
            </Button>
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
