import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, CalendarCheck, Flame, Sparkles } from 'lucide-react';
import { ParallaxMedia, ScrollReveal } from '@/components/ui/MotionPrimitives';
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
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { PRICE_RANGES } from '@/data/demoVehicles';
import type { VehicleFiltersState } from '@/types';

function CinematicReveal({ active, children }: { active: boolean; children: ReactNode }) {
  if (!active) return <>{children}</>;
  return (
    <motion.div
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function CinematicSectionTag({ index, label }: { index: string; label: string }) {
  return (
    <div className="mb-2.5 flex items-center gap-3">
      <span className="font-mono text-[11px] font-semibold tracking-[0.2em] text-red-500">
        {index}
      </span>
      <span className="h-[1px] w-8 bg-red-500/70" />
      <span className="text-[11px] font-semibold tracking-[0.26em] text-zinc-400 uppercase">
        {label}
      </span>
    </div>
  );
}

const MARQUEE_BRANDS = [
  'Porsche',
  'Mercedes-Benz',
  'BMW',
  'Audi',
  'Ferrari',
  'Lamborghini',
  'Land Rover',
  'Lexus',
  'Jaguar',
  'Volvo',
  'Toyota',
  'Hyundai',
  'Tata',
  'Mahindra',
  'Skoda',
  'Volkswagen',
  'Kia',
  'Jeep',
  'MG',
  'Mini',
];

export function HomePage() {
  useDocumentTitle('AutoVogue — Drive the Future.');
  const { vehicles, isDemoSource } = useVehicles();
  const { offers } = useOffers();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { isCinematic } = useSiteSettings();
  const pageVideoRef = useRef<HTMLVideoElement>(null);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    const el = pageVideoRef.current;
    if (!el) return;
    el.muted = true;
    el.defaultMuted = true;
    el.playsInline = true;
    if (el.readyState >= 2) {
      setVideoReady(true);
    }
    el.play().catch(() => {});
  }, []);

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

  const cardGridClass = isCinematic
    ? 'grid gap-8 sm:grid-cols-2 xl:grid-cols-3'
    : 'grid gap-6 sm:grid-cols-2 xl:grid-cols-4';

  return (
    <div className="relative bg-transparent">
      {/* Single fixed full-page looping video background (GPU-composited layer) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-black transform-gpu"
      >
        <video
          ref={pageVideoRef}
          src="/videos/hero-background.mp4"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          controls={false}
          disablePictureInPicture
          onPlaying={() => setVideoReady(true)}
          onCanPlay={() => setVideoReady(true)}
          className={`relative h-full w-full object-cover object-center transform-gpu transition-opacity duration-300 ${
            videoReady ? 'opacity-100' : 'opacity-0'
          }`}
        />
        <div className="absolute inset-0 bg-black/78" />
      </div>

      <div className="relative z-10">
      {/* 1. Hero Section */}
      <HeroSection />

      {/* Brand Marquee Ribbon (Cinematic Mode signature) */}
      {isCinematic ? (
        <div
          aria-label="Featured automotive marques"
          className="relative overflow-hidden border-y border-white/[0.08] bg-black/70 py-5"
        >
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-black/80 to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-black/80 to-transparent" />
          <div className="av-marquee-track flex w-max items-center gap-12 whitespace-nowrap">
            {[...MARQUEE_BRANDS, ...MARQUEE_BRANDS].map((brand, i) => (
              <span
                key={`${brand}-${i}`}
                className="inline-flex items-center gap-12 font-display text-sm font-semibold tracking-[0.28em] text-zinc-300 uppercase transition-colors hover:text-white"
              >
                {brand}
                <span className="h-1.5 w-1.5 rotate-45 bg-red-600/80" />
              </span>
            ))}
          </div>
        </div>
      ) : null}

      {/* 2. Featured Vehicles + Search & Filters */}
      <CinematicReveal active={isCinematic}>
        <section
          id="featured"
          className={
            isCinematic
              ? 'relative w-full bg-black/35 py-24 lg:py-32'
              : 'relative w-full bg-black/35 py-20 lg:py-24'
          }
        >
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="mb-12 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            {isCinematic ? (
              <CinematicSectionTag index="01" label="Curated Portfolio" />
            ) : (
              <p className="text-xs font-semibold tracking-[0.22em] text-red-400 uppercase">
                Curated Portfolio
              </p>
            )}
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
        </ScrollReveal>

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
          <div className={cardGridClass}>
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
          </div>
        </section>
      </CinematicReveal>

      {/* 3. New Arrivals */}
      <CinematicReveal active={isCinematic}>
        <section
          className={
            isCinematic
              ? 'relative border-t border-white/[0.08] bg-black/50 py-24 lg:py-32'
              : 'border-t border-white/[0.06] bg-black/50 py-20 lg:py-24'
          }
        >
        {isCinematic ? <div aria-hidden="true" className="absolute top-0 left-0 h-[1px] w-full red-glow-line opacity-65" /> : null}
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              {isCinematic ? (
                <CinematicSectionTag index="02" label="Just Unveiled" />
              ) : (
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.22em] text-red-400 uppercase">
                  <Sparkles className="h-3.5 w-3.5" />
                  Just Unveiled
                </p>
              )}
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
          </ScrollReveal>

          <div className={cardGridClass}>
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
      </CinematicReveal>

      {/* 4. Best Selling Cars */}
      <CinematicReveal active={isCinematic}>
        <section className={isCinematic ? 'bg-black/30 py-24 lg:py-32' : 'bg-black/30 py-20 lg:py-24'}>
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              {isCinematic ? (
                <CinematicSectionTag index="03" label="Client Favorites" />
              ) : (
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.22em] text-red-400 uppercase">
                  <Flame className="h-3.5 w-3.5" />
                  Client Favorites
                </p>
              )}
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
          </ScrollReveal>

          <div className={cardGridClass}>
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
      </CinematicReveal>

      {/* Full-Width Cinematic Editorial Spotlight (existing asset, zero new images) */}
      {isCinematic ? (
        <CinematicReveal active={isCinematic}>
          <section className="relative flex min-h-[68vh] items-center overflow-hidden border-y border-white/[0.08] bg-black">
            <ParallaxMedia
              src="/images/porsche-911-gts.jpg"
              alt="Porsche 911 Carrera GTS Carmine Red studio showcase"
              className="absolute inset-0 h-full w-full"
              imgClassName="object-cover object-center opacity-70"
              offset={30}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black via-black/75 to-black/25" />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/70" />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-6 bottom-4 hidden font-display text-[11vw] leading-none font-black tracking-[0.12em] text-white/[0.04] uppercase select-none lg:block"
            >
              PRECISION
            </div>
            <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 py-20 sm:px-6 lg:px-8">
              <div className="max-w-2xl">
                <CinematicSectionTag index="04" label="Flagship Atelier" />
                <h2 className="font-display text-4xl font-black tracking-[0.04em] text-white uppercase sm:text-5xl lg:text-6xl">
                  Engineered For Pure Presence.
                </h2>
                <p className="mt-5 max-w-lg text-sm leading-relaxed text-zinc-300 sm:text-base">
                  Private viewing suites across Mumbai, Delhi NCR, and Bengaluru. Reserve a
                  bespoke allocation, compare trims side-by-side, or schedule an evening private
                  drive.
                </p>
                <div className="mt-8 flex flex-wrap gap-3.5">
                  <Link to="/cars/porsche-911-carrera-gts">
                    <Button size="lg" className="rounded-none px-8 text-xs tracking-[0.2em] uppercase">
                      Inspect 911 GTS
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Link to="/test-drive">
                    <Button
                      variant="outline"
                      size="lg"
                      className="rounded-none border-white/30 bg-black/50 px-8 text-xs tracking-[0.2em] uppercase"
                    >
                      Private Appointment
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </section>
        </CinematicReveal>
      ) : null}

      {/* 5. Exclusive Offers */}
      <CinematicReveal active={isCinematic}>
        <section
          className={
            isCinematic
              ? 'border-t border-white/[0.08] bg-black/50 py-24 lg:py-32'
              : 'border-t border-white/[0.06] bg-black/50 py-20 lg:py-24'
          }
        >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              {isCinematic ? (
                <CinematicSectionTag index="05" label="Seasonal Privileges" />
              ) : (
                <p className="text-xs font-semibold tracking-[0.22em] text-red-400 uppercase">
                  Seasonal Privileges
                </p>
              )}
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
          </ScrollReveal>
          <OffersSection offers={offers} limit={2} />
        </div>
        </section>
      </CinematicReveal>

      {/* 6. Why Choose AutoVogue? */}
      <CinematicReveal active={isCinematic}>
        <WhyChooseUs />
      </CinematicReveal>

      {/* 7. Customer Testimonials */}
      <CinematicReveal active={isCinematic}>
        <TestimonialsSection />
      </CinematicReveal>

      {/* 8. Book a Test Drive */}
      <CinematicReveal active={isCinematic}>
        <section
          id="book-test-drive"
          className={
            isCinematic
              ? 'relative overflow-hidden border-t border-white/[0.08] bg-black/45 py-20 lg:py-24'
              : 'relative overflow-hidden border-t border-white/[0.06] bg-black/45 py-20 lg:py-24'
          }
        >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-0 h-96 w-96 -translate-y-1/2 rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(220,38,38,0.09) 0%, transparent 70%)',
          }}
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
              <ParallaxMedia
                src="/images/mercedes-amg-gt.jpg"
                alt="Mercedes-AMG GT 63 prepared for test drive"
                className="aspect-[16/9] rounded-2xl border border-white/10"
                offset={18}
              />
            </div>

            <div className="glass-panel rounded-2xl p-6 sm:p-8 lg:col-span-7">
              <TestDriveForm compact />
            </div>
          </div>
        </div>
        </section>
      </CinematicReveal>

      {/* 9. Contact Information */}
      <CinematicReveal active={isCinematic}>
        <ContactSection />
      </CinematicReveal>
      </div>
    </div>
  );
}
