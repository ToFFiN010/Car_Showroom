import { useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  Car,
  Landmark,
  RefreshCw,
  Shield,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { SHOWROOM_SERVICES } from '@/data/showroomData';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { EnquiryForm } from '@/components/forms/EnquiryForm';
import { formatInrCompact } from '@/utils/format';

const SERVICE_ICONS = [Landmark, Sparkles, RefreshCw, Shield, Car, BadgeCheck];

export function ServicesPage() {
  useDocumentTitle('Ownership Services — AutoVogue');
  const [selectedService, setSelectedService] = useState<string | null>(null);

  // Interactive quick trade-in estimator
  const [origPriceLakh, setOrigPriceLakh] = useState(55);
  const [vehicleAge, setVehicleAge] = useState(3);
  const [kmDriven, setKmDriven] = useState(28000);

  const estimatedValueInr = Math.max(
    origPriceLakh * 100000 * 0.25,
    origPriceLakh *
      100000 *
      Math.pow(0.86, vehicleAge) *
      Math.max(0.75, 1 - kmDriven / 350000)
  );

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="mb-12 border-b border-white/[0.07] pb-8">
        <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.22em] text-red-400 uppercase">
          <Wrench className="h-3.5 w-3.5" />
          Atelier &amp; Concierge
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
          Ownership Services
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-zinc-400">
          Beyond acquisition, AutoVogue safeguards every kilometer with museum-grade detailing,
          private-banking finance, transparent appraisals, and enclosed pan-India logistics.
        </p>
      </div>

      {/* Services Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {SHOWROOM_SERVICES.map((service, i) => {
          const Icon = SERVICE_ICONS[i % SERVICE_ICONS.length];
          return (
            <div
              key={service.id}
              className="studio-card flex flex-col justify-between rounded-2xl p-6 transition hover:-translate-y-1"
            >
              <div>
                <div className="mb-5 flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-red-500/30 bg-red-600/15 text-red-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-[11px] text-zinc-300">
                    {service.metrics}
                  </span>
                </div>
                <h2 className="font-display text-xl font-bold text-white">{service.title}</h2>
                <p className="mt-1 text-xs font-medium text-red-400">{service.subtitle}</p>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400">{service.description}</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="mt-6 self-start"
                onClick={() => setSelectedService(service.title)}
              >
                Request Consultation
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          );
        })}
      </div>

      {/* Interactive Trade-In Estimator */}
      <section className="mt-16 glass-panel rounded-3xl p-6 sm:p-10">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-6">
            <div>
              <p className="text-xs font-semibold tracking-[0.22em] text-red-400 uppercase">
                Quick Appraisal Tool
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-bold text-white sm:text-3xl">
                Indicative Trade-In Estimator
              </h2>
              <p className="mt-1.5 text-sm text-zinc-400">
                Get an instant ballpark valuation for your current vehicle before booking a physical
                doorstep appraisal.
              </p>
            </div>

            <div className="space-y-5">
              <div>
                <div className="mb-2 flex justify-between text-xs">
                  <span className="text-zinc-300">Original Ex-Showroom Price</span>
                  <span className="font-mono font-semibold text-white">
                    {formatInrCompact(origPriceLakh * 100000)}
                  </span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={350}
                  step={5}
                  value={origPriceLakh}
                  onChange={(e) => setOrigPriceLakh(Number(e.target.value))}
                  className="av-slider w-full"
                />
              </div>

              <div>
                <div className="mb-2 flex justify-between text-xs">
                  <span className="text-zinc-300">Vehicle Age</span>
                  <span className="font-mono font-semibold text-white">{vehicleAge} Years</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={8}
                  step={1}
                  value={vehicleAge}
                  onChange={(e) => setVehicleAge(Number(e.target.value))}
                  className="av-slider w-full"
                />
              </div>

              <div>
                <div className="mb-2 flex justify-between text-xs">
                  <span className="text-zinc-300">Odometer Reading</span>
                  <span className="font-mono font-semibold text-white">
                    {kmDriven.toLocaleString('en-IN')} km
                  </span>
                </div>
                <input
                  type="range"
                  min={5000}
                  max={120000}
                  step={5000}
                  value={kmDriven}
                  onChange={(e) => setKmDriven(Number(e.target.value))}
                  className="av-slider w-full"
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-red-500/30 bg-zinc-950/90 p-7 text-center lg:col-span-5">
            <p className="text-xs font-semibold tracking-[0.2em] text-zinc-400 uppercase">
              Estimated Trade-In Range
            </p>
            <p className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">
              {formatInrCompact(estimatedValueInr * 0.94)} – {formatInrCompact(estimatedValueInr * 1.06)}
            </p>
            <p className="mt-2 text-xs text-zinc-500">
              Indicative range only. Final offer depends on service history and physical inspection.
            </p>
            <Button
              fullWidth
              size="lg"
              className="mt-6"
              onClick={() => setSelectedService('Instant Trade-In Appraisal')}
            >
              Book Doorstep Appraisal
            </Button>
          </div>
        </div>
      </section>

      <Modal
        open={Boolean(selectedService)}
        onClose={() => setSelectedService(null)}
        title={selectedService ?? 'Service Enquiry'}
        subtitle="Our ownership concierge responds within 2 business hours."
      >
        {selectedService ? (
          <EnquiryForm
            enquiryType="Service"
            defaultMessage={`I would like to schedule a consultation for "${selectedService}". Please contact me with available slots and details.`}
          />
        ) : null}
      </Modal>
    </div>
  );
}
