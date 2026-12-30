import { motion } from 'framer-motion';
import { Quote, Star } from 'lucide-react';
import { TESTIMONIALS } from '@/data/showroomData';
import { ScrollReveal } from '@/components/ui/MotionPrimitives';

export function TestimonialsSection() {
  return (
    <section className="py-20 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="mb-12 max-w-xl">
          <p className="text-xs font-semibold tracking-[0.22em] text-red-400 uppercase">
            Client Stories
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Trusted by enthusiasts across India.
          </h2>
        </ScrollReveal>

        <div className="grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((t, idx) => (
            <motion.blockquote
              key={t.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: idx * 0.07 }}
              className="studio-card relative flex flex-col justify-between rounded-2xl p-6"
            >
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex gap-1" aria-label={`${t.rating} out of 5 stars`}>
                    {Array.from({ length: t.rating }).map((_, i) => (
                      <Star
                        key={i}
                        className="h-3.5 w-3.5 fill-red-500 text-red-500"
                      />
                    ))}
                  </div>
                  <Quote className="h-5 w-5 text-white/15" />
                </div>
                <p className="text-sm leading-relaxed text-zinc-200">“{t.quote}”</p>
              </div>

              <footer className="mt-6 border-t border-white/[0.06] pt-4">
                <p className="font-display text-sm font-bold text-white">{t.name}</p>
                <p className="text-xs text-zinc-400">
                  {t.role} • {t.city}
                </p>
                <div className="mt-2 flex items-center justify-between text-[11px]">
                  <span className="font-medium text-red-400">{t.vehicle}</span>
                  <span className="text-zinc-500">{t.date}</span>
                </div>
              </footer>
            </motion.blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
