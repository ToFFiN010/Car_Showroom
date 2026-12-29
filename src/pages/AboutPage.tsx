import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Award, Building2, Globe2, ShieldCheck } from 'lucide-react';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useVehicles } from '@/hooks/useVehicles';
import { Button } from '@/components/ui/Button';

export function AboutPage() {
  useDocumentTitle('About Us — AutoVogue');
  const { vehicles } = useVehicles();
  const brands = Array.from(new Set(vehicles.map((v) => v.brand))).sort();
  const STATS = [
    { value: '1,400+', label: 'Vehicles Delivered' },
    { value: String(brands.length), label: 'Marquee Brands' },
    { value: '3', label: 'Architectural Galleries' },
    { value: '4.9 / 5', label: 'Client Satisfaction' },
  ];

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16 space-y-20">
      {/* Editorial Hero */}
      <div className="grid items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6 space-y-5">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.22em] text-red-400 uppercase">
            <Building2 className="h-3.5 w-3.5" />
            Our Heritage
          </p>
          <h1 className="font-display text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
            Curating automotive excellence with quiet precision.
          </h1>
          <p className="text-sm leading-relaxed text-zinc-300 sm:text-base">
            Founded for discerning drivers across India, AutoVogue reimagines the traditional car
            dealership as an architectural sanctuary. Instead of aggressive sales floors, every
            visit centers on engineering appreciation, transparent pricing, and unhurried private
            consultations.
          </p>
          <p className="text-sm leading-relaxed text-zinc-400">
            From track-bred Porsche and BMW M coupes to flagship electric tourers and India’s finest
            5-star SUVs from Tata and Mahindra, our inventory bridges global craftsmanship with
            everyday practicality.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/cars">
              <Button size="lg">
                Explore Inventory
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/contact">
              <Button variant="outline" size="lg">
                Visit a Gallery
              </Button>
            </Link>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative overflow-hidden rounded-3xl border border-white/10 lg:col-span-6"
        >
          <img
            src="/images/hero-showroom.jpg"
            alt="AutoVogue minimalist showroom architecture"
            className="aspect-[16/10] w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
          <div className="absolute right-5 bottom-5 left-5 flex items-center justify-between text-xs text-zinc-200">
            <span className="font-display font-semibold tracking-wider uppercase">
              Worli Flagship Atelier
            </span>
            <span className="font-mono text-zinc-400">Mumbai • Est. 2016</span>
          </div>
        </motion.div>
      </div>

      {/* Metrics Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {STATS.map((s) => (
          <div key={s.label} className="studio-card rounded-2xl p-6 text-center">
            <p className="font-display text-3xl font-bold text-white sm:text-4xl">{s.value}</p>
            <p className="mt-1 text-xs font-medium tracking-wider text-zinc-400 uppercase">
              {s.label}
            </p>
          </div>
        ))}
      </div>

      {/* Three Pillars */}
      <div className="grid gap-6 md:grid-cols-3">
        {[
          {
            icon: ShieldCheck,
            title: 'Uncompromising Standards',
            desc: 'Every vehicle passes a strict 240-point engineering inspection and provenance check before entering the showroom floor.',
          },
          {
            icon: Globe2,
            title: 'Global & Indian Marquees',
            desc: 'We celebrate both European performance icons and homegrown 5-star engineering leaders side by side with equal rigor.',
          },
          {
            icon: Award,
            title: 'Long-Term Relationships',
            desc: 'Over 62% of our annual deliveries go to returning collectors, families, and personal referrals across India.',
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="glass-panel rounded-2xl p-6">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl border border-red-500/30 bg-red-600/15 text-red-400">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="font-display text-lg font-bold text-white">{item.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">{item.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Brand Portfolio */}
      <section className="rounded-3xl border border-white/[0.07] bg-[#0a0a0e] p-8 sm:p-10">
        <p className="text-center text-xs font-semibold tracking-[0.24em] text-red-400 uppercase">
          Curated Marquees
        </p>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {brands.map((brand) => (
            <Link
              key={brand}
              to={`/cars?brand=${encodeURIComponent(brand)}`}
              className="flex h-16 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.02] font-display text-base font-semibold tracking-wider text-zinc-200 transition hover:border-red-500/45 hover:bg-red-600/10 hover:text-white"
            >
              {brand}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
