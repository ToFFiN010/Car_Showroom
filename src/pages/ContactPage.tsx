import { useState } from 'react';
import { Clock, Mail, MapPin, Phone, Sparkles } from 'lucide-react';
import { SHOWROOM_LOCATIONS } from '@/data/showroomData';
import { EnquiryForm } from '@/components/forms/EnquiryForm';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { cn } from '@/utils/cn';

export function ContactPage() {
  useDocumentTitle('Contact Galleries — AutoVogue');
  const [activeId, setActiveId] = useState(SHOWROOM_LOCATIONS[0].id);
  const active = SHOWROOM_LOCATIONS.find((l) => l.id === activeId) ?? SHOWROOM_LOCATIONS[0];

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="mb-12 border-b border-white/[0.07] pb-8">
        <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.22em] text-red-400 uppercase">
          <MapPin className="h-3.5 w-3.5" />
          Flagship Galleries
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
          Contact AutoVogue
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-zinc-400">
          Connect with our Mumbai, Delhi NCR, or Bengaluru galleries for private viewings, bespoke
          orders, corporate fleet enquiries, or delivery coordination.
        </p>
      </div>

      {/* Location Switcher */}
      <div className="mb-8 flex flex-wrap gap-2">
        {SHOWROOM_LOCATIONS.map((loc) => (
          <button
            key={loc.id}
            type="button"
            onClick={() => setActiveId(loc.id)}
            className={cn(
              'rounded-xl border px-5 py-2.5 text-xs font-semibold tracking-wider uppercase transition cursor-pointer',
              activeId === loc.id
                ? 'border-red-500 bg-red-600 text-white'
                : 'border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/25 hover:text-white'
            )}
          >
            {loc.city}
          </button>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <div className="studio-card rounded-2xl p-6 space-y-5">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-red-400 uppercase">
                {active.city} Showroom
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-white">{active.name}</h2>
              <p className="mt-1 font-mono text-[11px] text-zinc-500">{active.coordinates}</p>
            </div>

            <div className="space-y-3 text-sm text-zinc-300">
              <p className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                <span>{active.address}</span>
              </p>
              <p className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-red-400" />
                <a href={`tel:${active.phone.replace(/\s/g, '')}`} className="hover:text-white">
                  {active.phone}
                </a>
              </p>
              <p className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-red-400" />
                <a href={`mailto:${active.email}`} className="hover:text-white">
                  {active.email}
                </a>
              </p>
              <p className="flex items-center gap-3">
                <Clock className="h-4 w-4 shrink-0 text-red-400" />
                <span>{active.hours}</span>
              </p>
            </div>

            <div className="border-t border-white/[0.07] pt-4">
              <p className="mb-2.5 flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
                <Sparkles className="h-3.5 w-3.5 text-red-400" />
                Available Facilities
              </p>
              <div className="flex flex-wrap gap-2">
                {active.services.map((s) => (
                  <span
                    key={s}
                    className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-xs text-zinc-200"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-white/10">
            <img
              src="/images/bmw-m4.jpg"
              alt="AutoVogue gallery floor"
              className="aspect-[16/10] w-full object-cover"
            />
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-6 sm:p-8 lg:col-span-7">
          <h2 className="font-display text-2xl font-bold text-white">Send a Message</h2>
          <p className="mt-1 mb-6 text-xs text-zinc-400">
            Enquiry directed to the <strong className="text-zinc-200">{active.name}</strong> desk.
          </p>
          <EnquiryForm
            enquiryType="General"
            defaultMessage={`Hello ${active.name} team, I would like to arrange a private showroom visit and discuss available inventory.`}
          />
        </div>
      </div>
    </div>
  );
}
