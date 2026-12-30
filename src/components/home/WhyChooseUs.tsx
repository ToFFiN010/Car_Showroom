import { motion } from 'framer-motion';
import { BadgeCheck, KeyRound, Landmark, ShieldCheck } from 'lucide-react';
import { ScrollReveal } from '@/components/ui/MotionPrimitives';

const PILLARS = [
  {
    icon: ShieldCheck,
    title: 'Multi-Point Certified Provenance',
    description:
      'Every flagship undergoes a 240-point mechanical, structural, and paint-depth inspection inside our climate-controlled atelier.',
    stat: '240-Pt Audit',
  },
  {
    icon: Landmark,
    title: 'Transparent INR Pricing & Finance',
    description:
      'Zero hidden brokerage fees. Compare exact ex-showroom pricing and tailor bespoke EMIs directly with our private banking partners.',
    stat: 'From 7.99%*',
  },
  {
    icon: KeyRound,
    title: 'Doorstep Private Test Drives',
    description:
      'Experience your shortlisted car inside our flagship galleries or request a chauffeur-delivered drive directly to your residence.',
    stat: 'Same-Week Slot',
  },
  {
    icon: BadgeCheck,
    title: 'White-Glove Ownership Concierge',
    description:
      'Dedicated relationship manager overseeing registration, PPF protection, zero-dep insurance, EV wallbox setup, and enclosed delivery.',
    stat: 'Pan-India Care',
  },
];

export function WhyChooseUs() {
  return (
    <section className="relative border-y border-white/[0.06] bg-black/45 py-20 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <p className="text-xs font-semibold tracking-[0.22em] text-red-400 uppercase">
              The AutoVogue Standard
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Why discerning drivers choose AutoVogue.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-zinc-400">
            Designed around discretion, engineering rigor, and effortless speed — elevating every
            stage from discovery to delivery day.
          </p>
        </ScrollReveal>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((item, i) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: i * 0.06 }}
                className="studio-card flex flex-col justify-between rounded-2xl p-6"
              >
                <div>
                  <div className="mb-5 flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-red-500/30 bg-red-600/15 text-red-400">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-[11px] font-medium text-zinc-400">
                      0{i + 1}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-white">{item.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
                    {item.description}
                  </p>
                </div>
                <div className="mt-6 border-t border-white/[0.06] pt-4">
                  <span className="font-mono text-xs font-semibold tracking-wider text-red-400 uppercase">
                    {item.stat}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
