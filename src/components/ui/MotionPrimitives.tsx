import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { cn } from '@/utils/cn';

const LUXURY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Derive a sibling WebP URL for local `/images/*.jpg` assets while leaving
 * external URLs, data URIs, and already-WebP paths untouched.
 */
export function toWebpSrc(src: string): string | null {
  if (!src.startsWith('/images/')) return null;
  if (!/\.jpe?g$/i.test(src)) return null;
  return src.replace(/\.jpe?g$/i, '.webp');
}

/**
 * Ultra-thin scroll progress accent rail pinned at the very top of the viewport.
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 260, damping: 34, restDelta: 0.001 });
  const shouldReduce = useReducedMotion();

  if (shouldReduce) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="av-scroll-progress fixed top-0 right-0 left-0 z-[70] h-[2px] origin-left pointer-events-none"
    />
  );
}

/**
 * GPU-composited viewport reveal (opacity + subtle translateY).
 * Triggers once at the right scroll threshold with zero layout shift.
 */
export function ScrollReveal({
  children,
  className,
  delay = 0,
  y = 26,
  amount = 0.12,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  amount?: number;
}) {
  const shouldReduce = useReducedMotion();

  if (shouldReduce) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount }}
      transition={{ duration: 0.65, delay, ease: LUXURY_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Smooth scroll-linked parallax wrapper for editorial automotive photography.
 */
export function ParallaxMedia({
  src,
  alt,
  className,
  imgClassName,
  offset = 22,
  priority = false,
}: {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  offset?: number;
  priority?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.1, 1.05, 1.1]);
  const webp = toWebpSrc(src);

  return (
    <div ref={containerRef} className={cn('relative overflow-hidden', className)}>
      <motion.div
        style={shouldReduce ? undefined : { y, scale }}
        className="h-full w-full will-change-transform"
      >
        <picture className="block h-full w-full">
          {webp ? <source srcSet={webp} type="image/webp" /> : null}
          <img
            src={src}
            alt={alt}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            fetchPriority={priority ? 'high' : 'auto'}
            className={cn('h-full w-full object-cover', imgClassName)}
          />
        </picture>
      </motion.div>
    </div>
  );
}

/**
 * Animated number counter that smoothly counts up when scrolled into view.
 */
export function AnimatedCounter({
  value,
  suffix = '',
  durationMs = 1100,
}: {
  value: number;
  suffix?: string;
  durationMs?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const shouldReduce = useReducedMotion();
  const [display, setDisplay] = useState(shouldReduce ? value : 0);

  useEffect(() => {
    if (!inView) return;
    if (shouldReduce) {
      setDisplay(value);
      return;
    }

    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min((now - start) / durationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, value, durationMs, shouldReduce]);

  return (
    <span ref={ref}>
      {display}
      {suffix}
    </span>
  );
}
