import { Sparkles } from 'lucide-react';
import { useVehicles } from '@/hooks/useVehicles';
import { useFavorites } from '@/hooks/useFavorites';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { VehicleCard } from '@/components/vehicles/VehicleCard';

export function NewArrivalsPage() {
  useDocumentTitle('New Arrivals — AutoVogue');
  const { vehicles } = useVehicles();
  const { isFavorite, toggleFavorite } = useFavorites();
  const newArrivals = vehicles.filter((v) => v.isNewArrival || v.year >= 2026);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="relative mb-12 overflow-hidden rounded-3xl border border-white/10 bg-black">
        <img
          src="/images/porsche-911-gts.jpg"
          alt="AutoVogue New Arrivals"
          className="h-64 w-full object-cover opacity-65 sm:h-80"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#070709] via-[#070709]/70 to-transparent" />
        <div className="absolute inset-0 flex flex-col justify-center p-7 sm:p-12">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.22em] text-red-400 uppercase">
            <Sparkles className="h-3.5 w-3.5" />
            Fresh Allocations
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
            New Arrivals
          </h1>
          <p className="mt-3 max-w-xl text-sm text-zinc-300">
            The latest 2025–2026 arrivals unveiled across Mumbai, Delhi NCR, and Bengaluru — ready
            for private viewing and test drive reservations.
          </p>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {newArrivals.map((vehicle, idx) => (
          <VehicleCard
            key={vehicle.id}
            vehicle={vehicle}
            index={idx}
            isFavorite={isFavorite(vehicle.id)}
            onToggleFavorite={toggleFavorite}
          />
        ))}
      </div>
    </div>
  );
}
