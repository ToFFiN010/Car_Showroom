import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, CalendarCheck, ChevronDown, ShieldCheck, Sparkles, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useVehicles } from '@/hooks/useVehicles';

export function HeroSection() {
  const { vehicles } = useVehicles();
  const brandCount = new Set(vehicles.map((v) => v.brand)).size;
  const stats = [
    { icon: Trophy, value: `${vehicles.length}+`, label: 'Curated Vehicles' },
    { icon: Sparkles, value: String(brandCount), label: 'Iconic Brands' },
    { icon: ShieldCheck, value: '3 Cities', label: 'India Galleries' },
  ];

  return (
    <section className="relative -mt-18 flex min-h-[92vh] w-full items-end overflow-hidden bg-[#070709] pt-24 pb-16 sm:items-center sm:pb-20">
      {/* Background Photography */}
      <motion.img
        initial={{ scale: 1.06 }}
        animate={{ scale: 1 }}
        transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
        src="/images/hero-showroom.jpg"
        alt="AutoVogue flagship grand touring coupe in dark architectural showroom"
        className="absolute inset-0 h-full w-full object-cover object-[72%_center] sm:object-right"
      />

      {/* Editorial Gradients */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#070709] via-[#070709]/80 to-[#070709]/15" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-transparent to-black/55" />
      <div className="absolute bottom-0 left-0 h-[1px] w-full red-glow-line opacity-80" />

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-red-500/35 bg-black/55 px-4 py-1.5 text-[11px] font-semibold tracking-[0.22em] text-red-300 uppercase backdrop-blur-md"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-red-500 shadow-[0_0_8px_#ef4444]" />
            AutoVogue Collection 2026
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="font-display text-5xl font-extrabold leading-[1.03] tracking-tight text-white sm:text-6xl lg:text-7xl"
          >
            Drive the
            <br />
            <span className="bg-gradient-to-r from-white via-zinc-100 to-red-400 bg-clip-text text-transparent">
              Future.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 font-display text-lg font-medium tracking-[0.14em] text-zinc-300 uppercase sm:text-xl"
          >
            Explore. <span className="text-red-500">Compare.</span> Own.
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.24 }}
            className="mt-4 max-w-lg text-sm leading-relaxed text-zinc-400 sm:text-base"
          >
            Discover an architecturally curated showroom featuring Porsche, BMW, Mercedes-Benz,
            Audi, Toyota, Hyundai, Tata, and Mahindra — transparent INR pricing, bespoke finance,
            and private concierge delivery.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.32 }}
            className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <Link to="/cars">
              <Button size="lg" className="w-full sm:w-auto">
                Explore Cars
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/test-drive">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                <CalendarCheck className="h-4 w-4 text-red-400" />
                Book a Test Drive
              </Button>
            </Link>
          </motion.div>

          {/* Compact stats bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.42 }}
            className="mt-12 grid max-w-lg grid-cols-3 gap-3 sm:gap-4"
          >
            {stats.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="rounded-xl border border-white/10 bg-black/50 p-3.5 backdrop-blur-xl"
                >
                  <Icon className="mb-1.5 h-4 w-4 text-red-400" />
                  <p className="font-display text-lg font-bold text-white sm:text-xl">
                    {item.value}
                  </p>
                  <p className="text-[11px] text-zinc-400">{item.label}</p>
                </div>
              );
            })}
          </motion.div>
        </div>
      </div>

      {/* Scroll cue */}
      <a
        href="#featured"
        aria-label="Scroll to featured vehicles"
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 text-[10px] tracking-[0.25em] text-zinc-400 uppercase transition hover:text-white md:flex"
      >
        <span>Scroll</span>
        <ChevronDown className="h-4 w-4 animate-bounce text-red-400" />
      </a>
    </section>
  );
}
