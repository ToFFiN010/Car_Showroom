import { memo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, Fuel, Gauge, Heart, Scale, Settings2 } from 'lucide-react';
import type { Vehicle } from '@/types';
import { formatInrCompact } from '@/utils/format';
import { Badge } from '@/components/ui/Badge';
import { toWebpSrc } from '@/components/ui/MotionPrimitives';
import { cn } from '@/utils/cn';
import { useCompare } from '@/hooks/useCompare';

interface VehicleCardProps {
  vehicle: Vehicle;
  isFavorite?: boolean;
  onToggleFavorite?: (vehicleId: string, vehicleName: string) => void;
  index?: number;
}

export const VehicleCard = memo(function VehicleCard({
  vehicle,
  isFavorite = false,
  onToggleFavorite,
  index = 0,
}: VehicleCardProps) {
  const { isCompared, toggleCompare } = useCompare();
  const compared = isCompared(vehicle.id);
  const fullName = `${vehicle.brand} ${vehicle.model}`;
  const webpSrc = toWebpSrc(vehicle.heroImage);

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.5, delay: Math.min((index % 8) * 0.055, 0.35), ease: [0.22, 1, 0.36, 1] }}
      className="av-vehicle-card group studio-card relative flex h-full flex-col overflow-hidden rounded-2xl"
    >
      {/* Subtle top sheen on hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 left-0 z-10 h-[1px] origin-center scale-x-0 bg-gradient-to-r from-transparent via-red-500/80 to-transparent transition-transform duration-500 group-hover:scale-x-100"
      />

      {/* Image Header */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-950">
        <picture className="block h-full w-full">
          {webpSrc ? <source srcSet={webpSrc} type="image/webp" /> : null}
          <img
            src={vehicle.heroImage}
            alt={`${vehicle.year} ${fullName}`}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.07]"
          />
        </picture>
        <div className="absolute inset-0 bg-gradient-to-t from-[#0e0e12] via-transparent to-black/35" />

        {/* Top badges & quick actions */}
        <div className="absolute top-3 right-3 left-3 flex items-start justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {vehicle.badge ? (
              <Badge variant={vehicle.isNewArrival ? 'crimson' : 'outline'}>{vehicle.badge}</Badge>
            ) : null}
            {vehicle.isDemo ? (
              <span className="rounded-full border border-white/15 bg-black/75 px-2 py-0.5 text-[10px] font-medium tracking-wider text-zinc-300 uppercase">
                Demo
              </span>
            ) : null}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => toggleCompare(vehicle)}
              title={compared ? 'Remove from comparison' : 'Add to comparison'}
              aria-label={compared ? `Remove ${fullName} from compare` : `Compare ${fullName}`}
              className={cn(
                'flex h-8 w-8 items-center justify-center rounded-full border transition cursor-pointer',
                compared
                  ? 'border-red-500 bg-red-600 text-white'
                  : 'border-white/15 bg-black/75 text-zinc-200 hover:border-white/35 hover:bg-black/90'
              )}
            >
              <Scale className="h-3.5 w-3.5" />
            </button>
            {onToggleFavorite ? (
              <button
                type="button"
                onClick={() => onToggleFavorite(vehicle.id, fullName)}
                title={isFavorite ? 'Remove from saved' : 'Save vehicle'}
                aria-label={isFavorite ? `Unsave ${fullName}` : `Save ${fullName}`}
                className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-full border transition cursor-pointer',
                  isFavorite
                    ? 'border-red-500/70 bg-red-600/35 text-red-400'
                    : 'border-white/15 bg-black/75 text-zinc-200 hover:border-white/35 hover:bg-black/90'
                )}
              >
                <Heart className={cn('h-3.5 w-3.5', isFavorite && 'fill-red-500 text-red-500')} />
              </button>
            ) : null}
          </div>
        </div>

        {/* Year pill */}
        <span className="absolute right-3 bottom-3 rounded-md border border-white/10 bg-black/80 px-2 py-0.5 font-mono text-[11px] font-medium text-zinc-200">
          {vehicle.year}
        </span>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-red-400 uppercase">
              {vehicle.brand}
            </p>
            <h3 className="mt-0.5 truncate font-display text-xl font-bold tracking-tight text-white">
              {vehicle.model}
            </h3>
            <p className="truncate text-xs text-zinc-400">{vehicle.variant}</p>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-[10px] tracking-wider text-zinc-500 uppercase">Ex-Showroom</p>
            <p className="font-display text-lg font-bold text-white">
              {formatInrCompact(vehicle.priceInr)}
            </p>
          </div>
        </div>

        {/* Key specs strip */}
        <div className="mt-4 grid grid-cols-3 gap-2 border-y border-white/[0.06] py-3">
          <div className="flex flex-col gap-1">
            <span className="inline-flex items-center gap-1 text-[10px] text-zinc-500 uppercase">
              <Fuel className="h-3 w-3 text-red-400/90" />
              Fuel
            </span>
            <span className="truncate text-xs font-medium text-zinc-200">{vehicle.fuelType}</span>
          </div>
          <div className="flex flex-col gap-1 border-x border-white/[0.06] px-2">
            <span className="inline-flex items-center gap-1 text-[10px] text-zinc-500 uppercase">
              <Settings2 className="h-3 w-3 text-red-400/90" />
              Gearbox
            </span>
            <span className="truncate text-xs font-medium text-zinc-200">
              {vehicle.transmission === 'Single-Speed EV' ? 'EV Single' : vehicle.transmission}
            </span>
          </div>
          <div className="flex flex-col gap-1 pl-1">
            <span className="inline-flex items-center gap-1 text-[10px] text-zinc-500 uppercase">
              <Gauge className="h-3 w-3 text-red-400/90" />
              Efficiency
            </span>
            <span className="truncate text-xs font-medium text-zinc-200">{vehicle.mileage}</span>
          </div>
        </div>

        {/* CTA */}
        <div className="mt-auto pt-4 flex items-center justify-between gap-3">
          <span className="flex items-center gap-1.5 text-[11px] text-zinc-400">
            <span
              className={cn(
                'h-1.5 w-1.5 rounded-full',
                vehicle.stockStatus === 'Available'
                  ? 'bg-emerald-400'
                  : vehicle.stockStatus === 'Limited'
                  ? 'bg-amber-400'
                  : 'bg-zinc-400'
              )}
            />
            {vehicle.stockStatus}
          </span>
          <Link
            to={`/cars/${vehicle.slug}`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.07] px-4 py-2 text-xs font-semibold text-white transition-all duration-300 group-hover:bg-red-600 hover:bg-red-500"
          >
            View Details
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
});
