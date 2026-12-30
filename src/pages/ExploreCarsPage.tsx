import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CarFront } from 'lucide-react';
import { useVehicles } from '@/hooks/useVehicles';
import { useFavorites } from '@/hooks/useFavorites';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { VehicleFilters } from '@/components/vehicles/VehicleFilters';
import { VehicleCard } from '@/components/vehicles/VehicleCard';
import { Button } from '@/components/ui/Button';
import { PRICE_RANGES } from '@/data/demoVehicles';
import type { VehicleFiltersState } from '@/types';

const PAGE_SIZE = 24;

export function ExploreCarsPage() {
  useDocumentTitle('Explore Cars — AutoVogue');
  const [searchParams] = useSearchParams();
  const { vehicles, isDemoSource } = useVehicles();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { isCinematic } = useSiteSettings();
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const [filters, setFilters] = useState<VehicleFiltersState>({
    search: searchParams.get('q') ?? '',
    brand: searchParams.get('brand') ?? 'All',
    fuelType: searchParams.get('fuel') ?? 'All',
    transmission: 'All',
    year: 'All',
    priceRange: 'all',
    sortBy: 'featured',
  });

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [filters]);

  const availableYears = useMemo(
    () => Array.from(new Set(vehicles.map((v) => v.year))).sort((a, b) => b - a),
    [vehicles]
  );

  const filtered = useMemo(() => {
    const query = filters.search.trim().toLowerCase();
    const range = PRICE_RANGES.find((r) => r.value === filters.priceRange) ?? PRICE_RANGES[0];

    const list = vehicles.filter((v) => {
      if (query) {
        const hay = `${v.brand} ${v.model} ${v.variant} ${v.bodyType} ${v.fuelType}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      if (filters.brand !== 'All' && v.brand !== filters.brand) return false;
      if (filters.fuelType !== 'All' && v.fuelType !== filters.fuelType) return false;
      if (filters.transmission !== 'All' && v.transmission !== filters.transmission) return false;
      if (filters.year !== 'All' && String(v.year) !== filters.year) return false;
      if (v.priceInr < range.min || v.priceInr > range.max) return false;
      return true;
    });

    const sorted = [...list];
    if (filters.sortBy === 'price-asc') sorted.sort((a, b) => a.priceInr - b.priceInr);
    else if (filters.sortBy === 'price-desc') sorted.sort((a, b) => b.priceInr - a.priceInr);
    else if (filters.sortBy === 'year-desc') sorted.sort((a, b) => b.year - a.year);
    else sorted.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
    return sorted;
  }, [vehicles, filters]);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="mb-10 flex flex-col justify-between gap-4 border-b border-white/[0.07] pb-8 lg:flex-row lg:items-end">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.22em] text-red-400 uppercase">
            <CarFront className="h-3.5 w-3.5" />
            Complete Collection
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Explore Cars
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-zinc-400">
            Browse performance coupes, electric grand tourers, and luxury SUVs across{' '}
            {new Set(vehicles.map((v) => v.brand)).size} global and Indian marquee brands. Click the
            scale icon on any card to compare up to 3 vehicles.
          </p>
        </div>
        {isDemoSource ? (
          <span className="inline-flex shrink-0 items-center self-start rounded-full border border-amber-500/30 bg-amber-950/25 px-3 py-1 text-[11px] font-medium text-amber-300 lg:self-auto">
            Demo Showroom Inventory (INR Ex-Showroom)
          </span>
        ) : null}
      </div>

      <div className="mb-8">
        <VehicleFilters
          filters={filters}
          onChange={setFilters}
          availableYears={availableYears}
          resultCount={filtered.length}
        />
      </div>

      {filtered.length === 0 ? (
        <div className="glass-panel rounded-2xl py-20 text-center px-6">
          <p className="font-display text-2xl font-bold text-white">No vehicles match your filters</p>
          <p className="mt-2 text-sm text-zinc-400">
            Reset one or more filters to view the full AutoVogue lineup.
          </p>
          <Button
            className="mt-6"
            variant="outline"
            onClick={() =>
              setFilters({
                search: '',
                brand: 'All',
                fuelType: 'All',
                transmission: 'All',
                year: 'All',
                priceRange: 'all',
                sortBy: 'featured',
              })
            }
          >
            Reset All Filters
          </Button>
        </div>
      ) : (
        <>
          <div
            className={
              isCinematic
                ? 'grid gap-8 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3'
                : 'grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
            }
          >
            {filtered.slice(0, visibleCount).map((vehicle, idx) => (
              <VehicleCard
                key={vehicle.id}
                vehicle={vehicle}
                index={idx % PAGE_SIZE}
                isFavorite={isFavorite(vehicle.id)}
                onToggleFavorite={toggleFavorite}
              />
            ))}
          </div>

          {filtered.length > visibleCount ? (
            <div className="mt-12 flex flex-col items-center gap-3">
              <p className="text-xs text-zinc-400">
                Showing <span className="font-mono text-white">{Math.min(visibleCount, filtered.length)}</span> of{' '}
                <span className="font-mono text-white">{filtered.length}</span> vehicles
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                >
                  Load More Vehicles
                </Button>
                <Button
                  size="lg"
                  variant="ghost"
                  onClick={() => setVisibleCount(filtered.length)}
                >
                  Show All ({filtered.length})
                </Button>
              </div>
            </div>
          ) : (
            <p className="mt-10 text-center text-xs text-zinc-500">
              Showing all {filtered.length} {filtered.length === 1 ? 'vehicle' : 'vehicles'}.
            </p>
          )}
        </>
      )}
    </div>
  );
}
