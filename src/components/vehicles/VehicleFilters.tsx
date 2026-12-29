import { useState } from 'react';
import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import {
  FUEL_TYPES,
  PRICE_RANGES,
  TRANSMISSION_TYPES,
  VEHICLE_BRANDS,
} from '@/data/demoVehicles';
import type { VehicleFiltersState } from '@/types';

const FEATURED_BRAND_CHIPS = [
  'All',
  'Porsche',
  'Ferrari',
  'Lamborghini',
  'BMW',
  'Mercedes-Benz',
  'Audi',
  'Land Rover',
  'Toyota',
  'Tata',
  'Mahindra',
];

interface VehicleFiltersProps {
  filters: VehicleFiltersState;
  onChange: (next: VehicleFiltersState) => void;
  availableYears: number[];
  resultCount: number;
}

const selectClasses =
  'h-10 w-full rounded-xl border border-white/10 bg-zinc-950/90 px-3 text-xs font-medium text-zinc-200 transition hover:border-white/25 focus:border-red-500/70 focus:outline-none cursor-pointer';

export function VehicleFilters({
  filters,
  onChange,
  availableYears,
  resultCount,
}: VehicleFiltersProps) {
  const [showAllBrands, setShowAllBrands] = useState(false);
  const chipBrands = showAllBrands
    ? VEHICLE_BRANDS
    : VEHICLE_BRANDS.filter((b) => FEATURED_BRAND_CHIPS.includes(b) || b === filters.brand);
  const hiddenBrandCount = VEHICLE_BRANDS.length - chipBrands.length;

  const hasActiveFilters =
    filters.search.trim() !== '' ||
    filters.brand !== 'All' ||
    filters.fuelType !== 'All' ||
    filters.transmission !== 'All' ||
    filters.year !== 'All' ||
    filters.priceRange !== 'all';

  const reset = () =>
    onChange({
      search: '',
      brand: 'All',
      fuelType: 'All',
      transmission: 'All',
      year: 'All',
      priceRange: 'all',
      sortBy: 'featured',
    });

  return (
    <div className="glass-panel rounded-2xl p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.16em] text-zinc-200 uppercase">
          <SlidersHorizontal className="h-4 w-4 text-red-400" />
          <span>Refine Inventory</span>
          <span className="ml-1 rounded-full bg-white/10 px-2 py-0.5 font-mono text-[11px] font-medium text-white normal-case tracking-normal">
            {resultCount} {resultCount === 1 ? 'vehicle' : 'vehicles'}
          </span>
        </div>

        <div className="flex items-center gap-3">
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-red-400 transition hover:text-red-300 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset filters
            </button>
          ) : null}
          <select
            aria-label="Sort vehicles"
            value={filters.sortBy}
            onChange={(e) =>
              onChange({ ...filters, sortBy: e.target.value as VehicleFiltersState['sortBy'] })
            }
            className="h-8 rounded-lg border border-white/10 bg-zinc-950 px-2.5 text-xs text-zinc-200 focus:border-red-500 focus:outline-none cursor-pointer"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="year-desc">Year: Newest First</option>
          </select>
        </div>
      </div>

      {/* Filter grid */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
        {/* Search */}
        <div className="relative sm:col-span-2 lg:col-span-2">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onChange({ ...filters, search: e.target.value })}
            placeholder="Search brand, model, or body..."
            aria-label="Search vehicles"
            className="h-10 w-full rounded-xl border border-white/10 bg-zinc-950/90 pr-3 pl-10 text-xs text-white placeholder:text-zinc-500 transition hover:border-white/25 focus:border-red-500/70 focus:outline-none"
          />
        </div>

        {/* Brand */}
        <select
          aria-label="Filter by brand"
          value={filters.brand}
          onChange={(e) => onChange({ ...filters, brand: e.target.value })}
          className={selectClasses}
        >
          {VEHICLE_BRANDS.map((brand) => (
            <option key={brand} value={brand}>
              {brand === 'All' ? 'All Brands' : brand}
            </option>
          ))}
        </select>

        {/* Price range */}
        <select
          aria-label="Filter by price range"
          value={filters.priceRange}
          onChange={(e) => onChange({ ...filters, priceRange: e.target.value })}
          className={selectClasses}
        >
          {PRICE_RANGES.map((range) => (
            <option key={range.value} value={range.value}>
              {range.label}
            </option>
          ))}
        </select>

        {/* Fuel type */}
        <select
          aria-label="Filter by fuel type"
          value={filters.fuelType}
          onChange={(e) => onChange({ ...filters, fuelType: e.target.value })}
          className={selectClasses}
        >
          {FUEL_TYPES.map((fuel) => (
            <option key={fuel} value={fuel}>
              {fuel === 'All' ? 'All Fuel Types' : fuel}
            </option>
          ))}
        </select>

        {/* Transmission + Year pair */}
        <div className="grid grid-cols-2 gap-2">
          <select
            aria-label="Filter by transmission"
            value={filters.transmission}
            onChange={(e) => onChange({ ...filters, transmission: e.target.value })}
            className={selectClasses}
          >
            {TRANSMISSION_TYPES.map((tx) => (
              <option key={tx} value={tx}>
                {tx === 'All' ? 'Gearbox' : tx === 'Single-Speed EV' ? 'EV' : tx}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by model year"
            value={filters.year}
            onChange={(e) => onChange({ ...filters, year: e.target.value })}
            className={selectClasses}
          >
            <option value="All">Year</option>
            {availableYears.map((y) => (
              <option key={y} value={String(y)}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Quick brand chips */}
      <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-white/[0.06] pt-3.5">
        {chipBrands.map((brand) => {
          const active = filters.brand === brand;
          return (
            <button
              key={brand}
              type="button"
              onClick={() => onChange({ ...filters, brand })}
              className={`rounded-full border px-3 py-1 text-[11px] font-medium transition cursor-pointer ${
                active
                  ? 'border-red-500 bg-red-600 text-white'
                  : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/25 hover:text-white'
              }`}
            >
              {brand}
            </button>
          );
        })}
        {VEHICLE_BRANDS.length > FEATURED_BRAND_CHIPS.length ? (
          <button
            type="button"
            onClick={() => setShowAllBrands((prev) => !prev)}
            className="rounded-full border border-dashed border-white/20 px-3 py-1 text-[11px] font-medium text-red-400 transition hover:border-red-500/50 hover:text-red-300 cursor-pointer"
          >
            {showAllBrands ? 'Show fewer' : `+${hiddenBrandCount} more brands`}
          </button>
        ) : null}
      </div>
    </div>
  );
}
