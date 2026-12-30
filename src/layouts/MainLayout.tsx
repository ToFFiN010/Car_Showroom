import { Outlet, useLocation, useOutlet } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { CompareDrawer } from '@/components/vehicles/CompareDrawer';
import { ScrollProgressBar } from '@/components/ui/MotionPrimitives';
import { useSiteSettings } from '@/hooks/useSiteSettings';

export function MainLayout() {
  const { isCinematic } = useSiteSettings();
  const location = useLocation();
  const outlet = useOutlet();

  return (
    <div
      className={
        isCinematic
          ? 'relative flex min-h-screen flex-col bg-black text-zinc-100'
          : 'flex min-h-screen flex-col bg-[#070709] text-zinc-100'
      }
    >
      {isCinematic ? <div aria-hidden="true" className="av-spotlight-backdrop" /> : null}
      <ScrollProgressBar />
      <Navbar />
      <main className="relative z-10 flex-1 pt-18">
        {isCinematic ? (
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            >
              {outlet}
            </motion.div>
          </AnimatePresence>
        ) : (
          <Outlet />
        )}
      </main>
      <Footer />
      <CompareDrawer />
    </div>
  );
}
