import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarCheck, Flame, Sparkles } from 'lucide-react';
import { HeroSection } from '@/components/home/HeroSection';
import { OffersSection } from '@/components/home/OffersSection';
import { WhyChooseUs } from '@/components/home/WhyChooseUs';
import { TestimonialsSection } from '@/components/home/TestimonialsSection';
import { ContactSection } from '@/components/home/ContactSection';
import { VehicleCard } from '@/components/vehicles/VehicleCard';
import { VehicleFilters } from '@/components/vehicles/VehicleFilters';
import { TestDriveForm } from '@/components/forms/TestDriveForm';
import { Button } from '@/components/ui/Button';
import { useOffers, useVehicles } from '@/hooks/useVehicles';
import { useFavorites } from '@/hooks/useFavorites';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { PRICE_RANGES } from '@/data/demoVehicles';
import type { VehicleFiltersState } from '@/types';

export function HomePage() {
  useDocumentTitle('AutoVogue — Drive the Future.');
  const { vehicles, isDemoSource } = useVehicles();
  const { offers } = useOffers();
  const { isFavorite, toggleFavorite } = useFavorites();

  const [filters, setFilters] = useState<VehicleFiltersState>({
    search: '',
    brand: 'All',
    fuelType: 'All',
    transmission: 'All',
    year: 'All',
    priceRange: 'all',
    sortBy: 'featured',
  });

  const availableYears = useMemo(
    () => Array.from(new Set(vehicles.map((v) => v.year))).sort((a, b) => b - a),
    [vehicles]
  );

  const filteredVehicles = useMemo(() => {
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

  const newArrivals = useMemo(() => vehicles.filter((v) => v.isNewArrival).slice(0, 4), [vehicles]);
  const bestSellers = useMemo(() => vehicles.filter((v) => v.isBestSeller).slice(0, 4), [vehicles]);

  return (
    <div className="bg-[#070709]">
      {/* 1. Hero Section */}
      <HeroSection />

      {/* 2. Featured Vehicles + Search & Filters */}
      <section id="featured" className="mx-auto max-w-[1440px] px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <div className="mb-10 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-semibold tracking-[0.22em] text-red-400 uppercase">
              Curated Portfolio
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Featured Vehicles
            </h2>
            {isDemoSource ? (
              <p className="mt-2 text-xs text-zinc-400">
                Showing realistic demo showroom inventory (ex-showroom INR) until live records are
                seeded into Supabase PostgreSQL.
              </p>
            ) : null}
          </div>
          <Link to="/cars">
            <Button variant="outline" size="sm">
              View Full Catalog ({vehicles.length})
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>

        <div className="mb-8">
          <VehicleFilters
            filters={filters}
            onChange={setFilters}
            availableYears={availableYears}
            resultCount={filteredVehicles.length}
          />
        </div>

        {filteredVehicles.length === 0 ? (
          <div className="glass-panel rounded-2xl py-16 text-center px-6">
            <p className="font-display text-xl font-bold text-white">No matching vehicles found</p>
            <p className="mt-2 text-sm text-zinc-400">
              Try relaxing your brand, budget, fuel type, or year filters.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-5"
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
              Show All Vehicles
            </Button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {filteredVehicles.slice(0, 8).map((vehicle, idx) => (
              <VehicleCard
                key={vehicle.id}
                vehicle={vehicle}
                index={idx}
                isFavorite={isFavorite(vehicle.id)}
                onToggleFavorite={toggleFavorite}
              />
            ))}
          </div>
        )}
      </section>

      {/* 3. New Arrivals */}
      <section className="border-t border-white/[0.06] bg-[#0a0a0e] py-20 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.22em] text-red-400 uppercase">
                <Sparkles className="h-3.5 w-3.5" />
                Just Unveiled
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                New Arrivals
              </h2>
            </div>
            <Link to="/new-arrivals">
              <Button variant="ghost" size="sm">
                Explore All New Arrivals
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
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
      </section>

      {/* 4. Best Selling Cars */}
      <section className="py-20 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.22em] text-red-400 uppercase">
                <Flame className="h-3.5 w-3.5" />
                Client Favorites
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Best Selling Cars
              </h2>
            </div>
            <Link to="/cars">
              <Button variant="ghost" size="sm">
                Compare Full Lineup
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {bestSellers.map((vehicle, idx) => (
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
      </section>

      {/* 5. Exclusive Offers */}
      <section className="border-t border-white/[0.06] bg-[#0a0a0e] py-20 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.22em] text-red-400 uppercase">
                Seasonal Privileges
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Exclusive Offers
              </h2>
            </div>
            <Link to="/offers">
              <Button variant="outline" size="sm">
                View All Offers
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
          <OffersSection offers={offers} limit={2} />
        </div>
      </section>

      {/* 6. Why Choose AutoVogue? */}
      <WhyChooseUs />

      {/* 7. Customer Testimonials */}
      <TestimonialsSection />

      {/* 8. Book a Test Drive */}
      <section
        id="book-test-drive"
        className="relative overflow-hidden border-t border-white/[0.06] bg-[#09090d] py-20 lg:py-24"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-0 h-96 w-96 -translate-y-1/2 rounded-full bg-red-600/[0.07] blur-[120px]"
        />
        <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-5">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.22em] text-red-400 uppercase">
                <CalendarCheck className="h-3.5 w-3.5" />
                Private Experience
              </p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
                Book a Test Drive.
              </h2>
              <p className="text-sm leading-relaxed text-zinc-400 sm:text-base">
                Experience the exhaust note, instant EV surge, or flagship cabin acoustics firsthand.
                Reserve a private gallery drive or request our chauffeur-delivered doorstep test
                drive.
              </p>
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-4">
                  <p className="font-display text-xl font-bold text-white">45–60 min</p>
                  <p className="mt-0.5 text-xs text-zinc-400">Dedicated Drive Route</p>
                </div>
                <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-4">
                  <p className="font-display text-xl font-bold text-white">Doorstep</p>
                  <p className="mt-0.5 text-xs text-zinc-400">Residence Option Available</p>
                </div>
              </div>
              <div className="overflow-hidden rounded-2xl border border-white/10">
                <img
                  src="/images/mercedes-amg-gt.jpg"
                  alt="Mercedes-AMG GT 63 prepared for test drive"
                  loading="lazy"
                  className="aspect-[16/9] w-full object-cover"
                />
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-6 sm:p-8 lg:col-span-7">
              <TestDriveForm compact />
            </div>
          </div>
        </div>
      </section>

      {/* 9. Contact Information */}
      <ContactSection />
    </div>
  );
}
