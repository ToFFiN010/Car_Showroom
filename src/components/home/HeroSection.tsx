import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, CalendarCheck, ChevronDown, ShieldCheck, Sparkles, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { AnimatedCounter } from '@/components/ui/MotionPrimitives';
import { useVehicles } from '@/hooks/useVehicles';
import { useSiteSettings } from '@/hooks/useSiteSettings';

export function HeroSection() {
  const { vehicles } = useVehicles();
  const { isCinematic, settings } = useSiteSettings();
  const sectionRef = useRef<HTMLElement>(null);
  const shouldReduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const contentY = useTransform(scrollYProgress, [0, 1], ['0%', '10%']);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0.25]);

  const brandCount = new Set(vehicles.map((v) => v.brand)).size;

  const headlineText = isCinematic ? settings.heroHeadline : 'Drive the Future.';
  const headlineWords = headlineText.split(/\s+/).filter(Boolean);
  const headlineFirst =
    headlineWords.length > 2
      ? headlineWords.slice(0, -1).join(' ')
      : headlineWords.length === 2
      ? headlineWords[0]
      : headlineText;
  const headlineLast = headlineWords.length >= 2 ? headlineWords[headlineWords.length - 1] : '';

  return (
    <section
      ref={sectionRef}
      className={
        isCinematic
          ? 'av-cinematic-hero relative -mt-18 flex min-h-[100svh] w-full items-end overflow-hidden bg-transparent pt-24 pb-16 sm:items-center sm:pb-20'
          : 'relative -mt-18 flex min-h-[96vh] w-full items-end overflow-hidden bg-transparent pt-24 pb-16 sm:items-center sm:pb-20'
      }
    >
      {/* Editorial Gradients & Ambient Light — lets HomePage's full-page video shine through */}
      {isCinematic ? <div aria-hidden="true" className="av-cinematic-hero-spotlight" /> : null}
      <div aria-hidden="true" className="av-ambient-drift pointer-events-none absolute inset-0" />
      <div
        className={
          isCinematic
            ? 'absolute inset-0 bg-gradient-to-r from-black/80 via-black/35 to-transparent'
            : 'absolute inset-0 bg-gradient-to-r from-black/75 via-black/45 to-transparent'
        }
      />
      <div
        className={
          isCinematic
            ? 'absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/45'
            : 'absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/45'
        }
      />
      <div className="absolute bottom-0 left-0 h-[1px] w-full red-glow-line opacity-95" />

      <motion.div
        style={shouldReduce ? undefined : { y: contentY, opacity: contentOpacity }}
        className="relative z-10 mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8 will-change-transform"
      >
        <div className={isCinematic ? 'max-w-4xl' : 'max-w-2xl'}>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="mb-7 inline-flex items-center gap-3"
          >
            {isCinematic ? (
              <span className="h-[1px] w-10 bg-red-500 shadow-[0_0_12px_#ef4444]" />
            ) : null}
            <span className="inline-flex items-center gap-2 rounded-full border border-red-500/40 bg-black/70 px-4 py-1.5 text-[11px] font-semibold tracking-[0.26em] text-red-300 uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-red-500 shadow-[0_0_10px_#ef4444]" />
              AutoVogue Collection 2026
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className={
              isCinematic
                ? 'av-cinematic-headline font-display text-5xl font-black leading-[0.92] tracking-[0.04em] text-white uppercase sm:text-7xl lg:text-[6.25rem] xl:text-[7rem]'
                : 'font-display text-5xl font-extrabold leading-[1.03] tracking-tight text-white sm:text-6xl lg:text-7xl'
            }
          >
            {isCinematic ? (
              <>
                {headlineFirst}
                {headlineLast ? (
                  <>
                    <br />
                    <span className="av-cinematic-accent-text">{headlineLast}</span>
                  </>
                ) : null}
              </>
            ) : (
              <>
                Drive the
                <br />
                <span className="bg-gradient-to-r from-white via-zinc-100 to-red-400 bg-clip-text text-transparent">
                  Future.
                </span>
              </>
            )}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className={
              isCinematic
                ? 'mt-6 font-display text-base font-medium tracking-[0.3em] text-zinc-200 uppercase sm:text-xl'
                : 'mt-5 font-display text-lg font-medium tracking-[0.14em] text-zinc-300 uppercase sm:text-xl'
            }
          >
            Explore. <span className="av-cinematic-accent-text text-red-500">Compare.</span> Own.
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.24 }}
            className="mt-5 max-w-xl text-sm leading-relaxed text-zinc-300/90 sm:text-base"
          >
            Discover an architecturally curated showroom featuring Porsche, BMW, Mercedes-Benz,
            Audi, Toyota, Hyundai, Tata, and Mahindra — transparent INR pricing, bespoke finance,
            and private concierge delivery.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.32 }}
            className="mt-9 flex flex-col gap-3.5 sm:flex-row sm:items-center"
          >
            <Link to="/cars">
              <Button
                size="lg"
                className={
                  isCinematic
                    ? 'w-full rounded-none px-9 py-3.5 text-xs tracking-[0.2em] uppercase sm:w-auto'
                    : 'w-full sm:w-auto'
                }
              >
                Explore Cars
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/test-drive">
              <Button
                variant="outline"
                size="lg"
                className={
                  isCinematic
                    ? 'w-full rounded-none border-white/30 bg-black/45 px-9 py-3.5 text-xs tracking-[0.2em] uppercase sm:w-auto'
                    : 'w-full sm:w-auto'
                }
              >
                <CalendarCheck className="h-4 w-4 text-red-400" />
                Book a Test Drive
              </Button>
            </Link>
          </motion.div>

          {/* Animated architectural telemetry strip */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.42 }}
            className={
              isCinematic
                ? 'mt-14 grid max-w-xl grid-cols-3 border-t border-white/15 pt-6'
                : 'mt-12 grid max-w-lg grid-cols-3 gap-3 sm:gap-4'
            }
          >
            {isCinematic ? (
              <>
                <div className="pr-4">
                  <p className="font-display text-3xl font-black tracking-tight text-white sm:text-4xl">
                    <AnimatedCounter value={vehicles.length} suffix="+" />
                  </p>
                  <p className="mt-1 text-[10px] tracking-[0.22em] text-zinc-400 uppercase">
                    Curated Vehicles
                  </p>
                </div>
                <div className="border-l border-white/15 px-4 sm:px-6">
                  <p className="font-display text-3xl font-black tracking-tight text-white sm:text-4xl">
                    <AnimatedCounter value={brandCount} />
                  </p>
                  <p className="mt-1 text-[10px] tracking-[0.22em] text-zinc-400 uppercase">
                    Iconic Brands
                  </p>
                </div>
                <div className="border-l border-white/15 pl-4 sm:pl-6">
                  <p className="font-display text-3xl font-black tracking-tight text-white sm:text-4xl">
                    <AnimatedCounter value={3} />
                  </p>
                  <p className="mt-1 text-[10px] tracking-[0.22em] text-zinc-400 uppercase">
                    India Galleries
                  </p>
                </div>
              </>
            ) : (
              <>
                <div className="rounded-xl border border-white/10 bg-black/50 p-3.5 backdrop-blur-xl">
                  <Trophy className="mb-1.5 h-4 w-4 text-red-400" />
                  <p className="font-display text-lg font-bold text-white sm:text-xl">
                    <AnimatedCounter value={vehicles.length} suffix="+" />
                  </p>
                  <p className="text-[11px] text-zinc-400">Curated Vehicles</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-black/50 p-3.5 backdrop-blur-xl">
                  <Sparkles className="mb-1.5 h-4 w-4 text-red-400" />
                  <p className="font-display text-lg font-bold text-white sm:text-xl">
                    <AnimatedCounter value={brandCount} />
                  </p>
                  <p className="text-[11px] text-zinc-400">Iconic Brands</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-black/50 p-3.5 backdrop-blur-xl">
                  <ShieldCheck className="mb-1.5 h-4 w-4 text-red-400" />
                  <p className="font-display text-lg font-bold text-white sm:text-xl">
                    <AnimatedCounter value={3} suffix=" Cities" />
                  </p>
                  <p className="text-[11px] text-zinc-400">India Galleries</p>
                </div>
              </>
            )}
          </motion.div>
        </div>
      </motion.div>

      {/* Scroll cue */}
      <a
        href="#featured"
        aria-label="Scroll to featured vehicles"
        className="absolute right-6 bottom-8 hidden flex-col items-center gap-2 text-[10px] tracking-[0.28em] text-zinc-400 uppercase transition hover:text-white md:flex lg:right-10"
      >
        <span>Scroll</span>
        {isCinematic ? (
          <span className="av-scroll-line block h-12 w-[1px] bg-gradient-to-b from-red-500 to-transparent" />
        ) : (
          <ChevronDown className="h-4 w-4 animate-bounce text-red-400" />
        )}
      </a>
    </section>
  );
}
