import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { SHOWROOM_LOCATIONS } from '@/data/showroomData';
import { EnquiryForm } from '@/components/forms/EnquiryForm';
import { ScrollReveal } from '@/components/ui/MotionPrimitives';

export function ContactSection() {
  return (
    <section id="contact" className="relative border-t border-white/[0.06] bg-black/45 py-20 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="mb-12 max-w-xl">
          <p className="text-xs font-semibold tracking-[0.22em] text-red-400 uppercase">
            Visit &amp; Connect
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Speak with our showroom concierge.
          </h2>
        </ScrollReveal>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="grid gap-4 lg:col-span-5">
            {SHOWROOM_LOCATIONS.map((loc, idx) => (
              <ScrollReveal key={loc.id} delay={idx * 0.07} y={20}>
                <div
                  className="studio-card rounded-2xl p-5"
                  style={{ animationDelay: `${-(idx * 1.15)}s` }}
                >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-semibold tracking-[0.18em] text-red-400 uppercase">
                      {loc.city}
                    </p>
                    <h3 className="mt-0.5 font-display text-lg font-bold text-white">{loc.name}</h3>
                  </div>
                  <span className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-0.5 font-mono text-[10px] text-zinc-400">
                    Open
                  </span>
                </div>
                <div className="mt-3 space-y-2 text-xs text-zinc-400">
                  <p className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-400" />
                    <span>{loc.address}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 shrink-0 text-red-400" />
                    <a href={`tel:${loc.phone.replace(/\s/g, '')}`} className="hover:text-white">
                      {loc.phone}
                    </a>
                  </p>
                  <p className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 shrink-0 text-red-400" />
                    <a href={`mailto:${loc.email}`} className="hover:text-white">
                      {loc.email}
                    </a>
                  </p>
                  <p className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 shrink-0 text-red-400" />
                    <span>{loc.hours}</span>
                  </p>
                </div>
                </div>
              </ScrollReveal>
            ))}
          </div>

          <ScrollReveal delay={0.12} className="glass-panel rounded-2xl p-6 sm:p-8 lg:col-span-7">
            <h3 className="font-display text-xl font-bold text-white">Send a Direct Enquiry</h3>
            <p className="mt-1 mb-6 text-xs text-zinc-400">
              Ask about allocations, custom ordering, trade-in appraisals, or private gallery hours.
            </p>
            <EnquiryForm enquiryType="General" />
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
