import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  CalendarCheck,
  Check,
  Expand,
  Fuel,
  Gauge,
  Heart,
  MapPin,
  Scale,
  Settings2,
  ShieldCheck,
  Users,
  Zap,
} from 'lucide-react';
import { fetchVehicleBySlug } from '@/services/vehicleService';
import { useVehicles } from '@/hooks/useVehicles';
import { useFavorites } from '@/hooks/useFavorites';
import { useCompare } from '@/hooks/useCompare';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { formatInrCompact, formatInrExact } from '@/utils/format';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { toWebpSrc } from '@/components/ui/MotionPrimitives';
import { FullScreenLoader } from '@/components/ui/Spinner';
import { EmiCalculator } from '@/components/vehicles/EmiCalculator';
import { GalleryLightbox } from '@/components/vehicles/GalleryLightbox';
import { VehicleCard } from '@/components/vehicles/VehicleCard';
import { TestDriveForm } from '@/components/forms/TestDriveForm';
import { EnquiryForm } from '@/components/forms/EnquiryForm';
import type { Vehicle } from '@/types';
import { cn } from '@/utils/cn';

export function VehicleDetailsPage() {
  const { slug = '' } = useParams();
  const { vehicles } = useVehicles();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { isCompared, toggleCompare } = useCompare();

  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [testDriveModalOpen, setTestDriveModalOpen] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setActiveImage(0);
    setSelectedColorIdx(0);
    fetchVehicleBySlug(slug)
      .then((res) => {
        if (active) setVehicle(res.vehicle);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  useDocumentTitle(
    vehicle ? `${vehicle.brand} ${vehicle.model} — AutoVogue` : 'Vehicle Details — AutoVogue'
  );

  if (loading) {
    return <FullScreenLoader label="Loading vehicle specifications..." />;
  }

  if (!vehicle) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-28 text-center">
        <h1 className="font-display text-3xl font-bold text-white">Vehicle Not Found</h1>
        <p className="mt-3 text-sm text-zinc-400">
          This listing may have been reserved or moved out of active showroom inventory.
        </p>
        <Link to="/cars" className="mt-6 inline-block">
          <Button>
            <ArrowLeft className="h-4 w-4" />
            Return to Explore Cars
          </Button>
        </Link>
      </div>
    );
  }

  const fullName = `${vehicle.brand} ${vehicle.model}`;
  const selectedColor = vehicle.colors[selectedColorIdx] ?? {
    name: 'Standard Finish',
    hex: '#18181b',
    priceDelta: 0,
  };
  const totalPriceInr = vehicle.priceInr + (selectedColor.priceDelta ?? 0);
  const baseGallery = vehicle.gallery.length > 0 ? vehicle.gallery : [vehicle.heroImage];
  const colorImage = selectedColor.image?.trim() || undefined;
  const colorImageIdx = colorImage ? baseGallery.indexOf(colorImage) : -1;
  const gallery =
    colorImage && colorImageIdx === -1 ? [colorImage, ...baseGallery] : baseGallery;
  const safeActiveImage = activeImage < gallery.length ? activeImage : 0;
  const saved = isFavorite(vehicle.id);
  const compared = isCompared(vehicle.id);

  const handleSelectColor = (index: number) => {
    const hadInjectedImage = Boolean(colorImage && colorImageIdx === -1);
    setSelectedColorIdx(index);
    const nextColorImage = vehicle.colors[index]?.image?.trim();
    if (nextColorImage) {
      const existingIdx = baseGallery.indexOf(nextColorImage);
      setActiveImage(existingIdx !== -1 ? existingIdx : 0);
    } else if (hadInjectedImage) {
      setActiveImage(0);
    }
  };

  const relatedVehicles = vehicles
    .filter((v) => v.id !== vehicle.id && (v.bodyType === vehicle.bodyType || v.brand === vehicle.brand))
    .slice(0, 3);

  const specs = [
    { icon: Zap, label: 'Engine / Motor', value: vehicle.engine },
    { icon: Gauge, label: 'Power Output', value: vehicle.power },
    { icon: Gauge, label: 'Peak Torque', value: vehicle.torque },
    { icon: Zap, label: '0–100 km/h', value: vehicle.acceleration },
    { icon: Gauge, label: 'Top Speed', value: vehicle.topSpeed },
    { icon: Fuel, label: 'Fuel Type', value: vehicle.fuelType },
    { icon: Settings2, label: 'Transmission', value: vehicle.transmission },
    { icon: Settings2, label: 'Drivetrain', value: vehicle.drivetrain },
    { icon: Fuel, label: 'Mileage / Range', value: vehicle.mileage },
    { icon: Users, label: 'Seating Capacity', value: `${vehicle.seating} Adults` },
    { icon: ShieldCheck, label: 'Safety Rating', value: vehicle.safetyRating },
    { icon: MapPin, label: 'Ground Clearance', value: vehicle.groundClearance || '—' },
    { icon: ShieldCheck, label: 'Boot / Luggage', value: vehicle.bootSpace || '—' },
    { icon: MapPin, label: 'Gallery Location', value: vehicle.location },
  ];

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      {/* Breadcrumb */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/cars"
          className="inline-flex items-center gap-2 text-xs font-medium text-zinc-400 transition hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Inventory
        </Link>
        <div className="flex items-center gap-2">
          <Badge variant={vehicle.stockStatus === 'Available' ? 'emerald' : 'amber'}>
            {vehicle.stockStatus}
          </Badge>
          {vehicle.isDemo ? <Badge variant="outline">Demo Listing</Badge> : null}
        </div>
      </div>

      {/* Main Split Showcase */}
      <div className="grid gap-10 lg:grid-cols-12">
        {/* Left: Interactive Gallery */}
        <div className="space-y-4 lg:col-span-7">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="group relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/10 bg-zinc-950"
          >
            <AnimatePresence mode="wait">
              <motion.picture
                key={gallery[safeActiveImage]}
                initial={{ opacity: 0.35, scale: 1.02 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.35 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="block h-full w-full"
              >
                {toWebpSrc(gallery[safeActiveImage]) ? (
                  <source srcSet={toWebpSrc(gallery[safeActiveImage])!} type="image/webp" />
                ) : null}
                <img
                  src={gallery[safeActiveImage]}
                  alt={`${fullName} in ${selectedColor.name} — gallery image ${safeActiveImage + 1}`}
                  onClick={() => setLightboxIndex(safeActiveImage)}
                  decoding="async"
                  className="h-full w-full cursor-zoom-in object-cover transition duration-500 group-hover:scale-[1.02]"
                />
              </motion.picture>
            </AnimatePresence>
            <button
              type="button"
              onClick={() => setLightboxIndex(safeActiveImage)}
              aria-label="Open fullscreen gallery"
              className="absolute right-4 bottom-4 inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-black/65 px-3 py-2 text-xs font-medium text-white backdrop-blur-md transition hover:bg-black cursor-pointer"
            >
              <Expand className="h-3.5 w-3.5" />
              Expand
            </button>
            <span className="absolute top-4 left-4 rounded-lg border border-white/15 bg-black/60 px-2.5 py-1 font-mono text-[11px] text-zinc-200 backdrop-blur-md">
              {vehicle.year} • {vehicle.bodyType}
            </span>
          </motion.div>

          {gallery.length > 1 ? (
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {gallery.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  className={cn(
                    'relative aspect-[16/10] overflow-hidden rounded-xl border-2 transition cursor-pointer',
                    safeActiveImage === i
                      ? 'border-red-500 shadow-[0_0_20px_rgba(220,38,38,0.35)]'
                      : 'border-white/10 opacity-70 hover:opacity-100'
                  )}
                >
                  <picture className="block h-full w-full">
                    {toWebpSrc(img) ? <source srcSet={toWebpSrc(img)!} type="image/webp" /> : null}
                    <img
                      src={img}
                      alt={`${fullName} thumbnail ${i + 1}`}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  </picture>
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {/* Right: Pricing, Colors, Actions */}
        <div className="space-y-6 lg:col-span-5">
          <div className="glass-panel rounded-2xl p-6 sm:p-7">
            <p className="text-xs font-semibold tracking-[0.22em] text-red-400 uppercase">
              {vehicle.brand}
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {vehicle.model}
            </h1>
            <p className="mt-1 text-sm text-zinc-400">{vehicle.variant}</p>

            <div className="mt-5 flex items-baseline justify-between gap-4 border-y border-white/[0.08] py-4">
              <div>
                <p className="text-[11px] tracking-wider text-zinc-500 uppercase">
                  Ex-Showroom Price (INR)
                </p>
                <p className="mt-0.5 font-display text-3xl font-bold text-white">
                  {formatInrCompact(totalPriceInr)}
                </p>
                <p className="font-mono text-xs text-zinc-400">{formatInrExact(totalPriceInr)}</p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => toggleCompare(vehicle)}
                  aria-label="Toggle comparison"
                  className={cn(
                    'flex h-10 w-10 items-center justify-center rounded-xl border transition cursor-pointer',
                    compared
                      ? 'border-red-500 bg-red-600 text-white'
                      : 'border-white/15 bg-white/[0.03] text-zinc-300 hover:text-white'
                  )}
                >
                  <Scale className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => toggleFavorite(vehicle.id, fullName)}
                  aria-label="Toggle wishlist"
                  className={cn(
                    'flex h-10 w-10 items-center justify-center rounded-xl border transition cursor-pointer',
                    saved
                      ? 'border-red-500/60 bg-red-600/20 text-red-400'
                      : 'border-white/15 bg-white/[0.03] text-zinc-300 hover:text-white'
                  )}
                >
                  <Heart className={cn('h-4 w-4', saved && 'fill-red-500 text-red-500')} />
                </button>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-zinc-300">{vehicle.description}</p>

            {/* Color selector */}
            {vehicle.colors.length > 0 ? (
              <div className="mt-6">
                <div className="mb-2.5 flex items-center justify-between text-xs">
                  <span className="font-medium text-zinc-400">Available Exterior Finishes</span>
                  <span className="font-semibold text-white">
                    {selectedColor.name}
                    {selectedColor.priceDelta ? ` (+${formatInrCompact(selectedColor.priceDelta)})` : ''}
                  </span>
                </div>
                <div className="flex flex-wrap gap-3">
                  {vehicle.colors.map((color, i) => {
                    const active = selectedColorIdx === i;
                    return (
                      <button
                        key={color.name}
                        type="button"
                        onClick={() => handleSelectColor(i)}
                        title={color.name}
                        aria-label={`Select color ${color.name}`}
                        className={cn(
                          'relative flex h-10 w-10 items-center justify-center rounded-full border-2 transition cursor-pointer',
                          active
                            ? 'border-red-500 scale-110 ring-2 ring-red-500/35'
                            : 'border-white/25 hover:border-white/60'
                        )}
                        style={{ backgroundColor: color.hex }}
                      >
                        {active ? (
                          <motion.span
                            initial={{ scale: 0.4, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ type: 'spring', stiffness: 460, damping: 24 }}
                            className="flex items-center justify-center"
                          >
                            <Check
                              className={cn(
                                'h-4 w-4',
                                ['#F1F2F4', '#EAECEB', '#EBEEF1', '#E9ECEF', '#DCE1E6', '#ECEDF0', '#C8CDD2'].includes(
                                  color.hex.toUpperCase()
                                )
                                  ? 'text-zinc-900'
                                  : 'text-white'
                              )}
                            />
                          </motion.span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {/* Primary CTAs */}
            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              <Button size="lg" fullWidth onClick={() => setTestDriveModalOpen(true)}>
                <CalendarCheck className="h-4 w-4" />
                Book Test Drive
              </Button>
              <a href="#vehicle-enquiry" className="block">
                <Button variant="outline" size="lg" fullWidth>
                  Request Quote
                </Button>
              </a>
            </div>

            {/* Highlights */}
            <ul className="mt-6 space-y-2 border-t border-white/[0.07] pt-5">
              {vehicle.highlights.map((hl) => (
                <li key={hl} className="flex items-start gap-2.5 text-xs text-zinc-300">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-400" />
                  <span>{hl}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Full Specifications */}
      <section className="mt-16">
        <h2 className="mb-6 font-display text-2xl font-bold text-white sm:text-3xl">
          Full Specifications
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {specs.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="studio-card rounded-xl p-4 flex items-start gap-3"
              >
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-red-600/15 text-red-400">
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] text-zinc-500 uppercase tracking-wider">{item.label}</p>
                  <p className="mt-0.5 text-sm font-semibold text-white">{item.value}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Equipment & Features */}
      <section className="mt-16">
        <h2 className="mb-6 font-display text-2xl font-bold text-white sm:text-3xl">
          Signature Features
        </h2>
        <div className="grid gap-6 md:grid-cols-3">
          {vehicle.features.map((group) => (
            <div key={group.category} className="studio-card rounded-2xl p-6">
              <h3 className="mb-4 font-display text-base font-bold text-red-400">
                {group.category}
              </h3>
              <ul className="space-y-3">
                {group.items.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5 text-sm text-zinc-200">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* EMI Calculator */}
      <section className="mt-16">
        <EmiCalculator vehiclePrice={totalPriceInr} vehicleName={fullName} />
      </section>

      {/* Vehicle Enquiry Form */}
      <section id="vehicle-enquiry" className="mt-16">
        <div className="glass-panel rounded-2xl p-6 sm:p-8 lg:p-10">
          <div className="mb-6 max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.22em] text-red-400 uppercase">
              Direct Showroom Desk
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-bold text-white sm:text-3xl">
              Enquire about the {fullName}
            </h2>
            <p className="mt-1.5 text-sm text-zinc-400">
              Receive a personalized on-road breakup for {selectedColor.name}, trade-in estimate,
              and earliest allocation date.
            </p>
          </div>
          <EnquiryForm
            vehicleId={vehicle.id}
            vehicleName={fullName}
            enquiryType="Vehicle"
            defaultMessage={`I would like an on-road quote, financing terms, and delivery timeline for the ${vehicle.year} ${fullName} (${vehicle.variant}) finished in ${selectedColor.name}.`}
          />
        </div>
      </section>

      {/* Related Vehicles */}
      {relatedVehicles.length > 0 ? (
        <section className="mt-20">
          <h2 className="mb-6 font-display text-2xl font-bold text-white sm:text-3xl">
            You May Also Consider
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {relatedVehicles.map((rel, idx) => (
              <VehicleCard
                key={rel.id}
                vehicle={rel}
                index={idx}
                isFavorite={isFavorite(rel.id)}
                onToggleFavorite={toggleFavorite}
              />
            ))}
          </div>
        </section>
      ) : null}

      {/* Modals */}
      <GalleryLightbox
        images={gallery}
        activeIndex={lightboxIndex}
        alt={fullName}
        onClose={() => setLightboxIndex(null)}
        onSelect={setLightboxIndex}
      />

      <Modal
        open={testDriveModalOpen}
        onClose={() => setTestDriveModalOpen(false)}
        title={`Book Test Drive — ${fullName}`}
        subtitle={`Selected finish: ${selectedColor.name}`}
      >
        <TestDriveForm
          defaultVehicleId={vehicle.id}
          defaultColor={selectedColor.name}
        />
      </Modal>
    </div>
  );
}
