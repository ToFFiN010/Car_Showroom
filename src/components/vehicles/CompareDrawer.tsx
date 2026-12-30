import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Scale, Trash2, X } from 'lucide-react';
import { useCompare } from '@/hooks/useCompare';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { formatInrCompact } from '@/utils/format';

export function CompareDrawer() {
  const { compareList, removeCompare, clearCompare, drawerOpen, setDrawerOpen } = useCompare();

  const rows = [
    { label: 'Ex-Showroom Price', render: (v: typeof compareList[0]) => formatInrCompact(v.priceInr) },
    { label: 'Model Year', render: (v: typeof compareList[0]) => String(v.year) },
    { label: 'Body Style', render: (v: typeof compareList[0]) => v.bodyType },
    { label: 'Fuel Type', render: (v: typeof compareList[0]) => v.fuelType },
    { label: 'Transmission', render: (v: typeof compareList[0]) => v.transmission },
    { label: 'Engine / Motor', render: (v: typeof compareList[0]) => v.engine },
    { label: 'Power Output', render: (v: typeof compareList[0]) => v.power },
    { label: 'Peak Torque', render: (v: typeof compareList[0]) => v.torque },
    { label: '0–100 km/h', render: (v: typeof compareList[0]) => v.acceleration },
    { label: 'Top Speed', render: (v: typeof compareList[0]) => v.topSpeed },
    { label: 'Efficiency / Range', render: (v: typeof compareList[0]) => v.mileage },
    { label: 'Drivetrain', render: (v: typeof compareList[0]) => v.drivetrain },
    { label: 'Seating Capacity', render: (v: typeof compareList[0]) => `${v.seating} Seats` },
    { label: 'Safety Rating', render: (v: typeof compareList[0]) => v.safetyRating },
  ];

  return (
    <>
      {/* Floating compare pill bar */}
      <AnimatePresence>
        {compareList.length > 0 && !drawerOpen ? (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            className="fixed bottom-5 left-1/2 z-40 w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2"
          >
            <div className="glass-panel flex items-center justify-between gap-4 rounded-2xl border border-red-500/35 px-4 py-3 shadow-[0_18px_50px_rgba(0,0,0,0.85)]">
              <div className="flex min-w-0 items-center gap-3">
                <div className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-600/20 text-red-400 sm:flex">
                  <Scale className="h-4 w-4" />
                </div>
                <div className="flex min-w-0 items-center gap-2 overflow-x-auto">
                  {compareList.map((car) => (
                    <span
                      key={car.id}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.06] px-2.5 py-1 text-xs font-medium text-white"
                    >
                      <span className="max-w-[110px] truncate">
                        {car.brand} {car.model}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeCompare(car.id)}
                        aria-label={`Remove ${car.model}`}
                        className="text-zinc-400 hover:text-white cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={clearCompare}
                  aria-label="Clear comparison"
                  className="rounded-lg p-2 text-zinc-400 transition hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
                <Button size="sm" onClick={() => setDrawerOpen(true)}>
                  Compare ({compareList.length})
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Full Comparison Modal */}
      <Modal
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Side-by-Side Comparison"
        subtitle="Compare engineering specs, performance, and pricing across your selected vehicles."
        maxWidthClass="max-w-5xl"
      >
        {compareList.length === 0 ? (
          <p className="py-10 text-center text-sm text-zinc-400">
            Select up to 3 vehicles using the scale button on any car card to compare them here.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-left text-xs">
              <thead>
                <tr>
                  <th className="w-40 pb-4 pr-4 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
                    Specification
                  </th>
                  {compareList.map((car) => (
                    <th key={car.id} className="pb-4 px-3 align-top">
                      <div className="studio-card relative overflow-hidden rounded-xl border border-white/10 bg-zinc-950 p-3">
                        <button
                          type="button"
                          onClick={() => removeCompare(car.id)}
                          aria-label={`Remove ${car.model}`}
                          className="absolute top-2 right-2 rounded-full bg-black/75 p-1 text-zinc-300 hover:text-white cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                        <img
                          src={car.heroImage}
                          alt={`${car.brand} ${car.model}`}
                          className="mb-2.5 aspect-[16/10] w-full rounded-lg object-cover"
                        />
                        <p className="text-[10px] font-semibold tracking-widest text-red-400 uppercase">
                          {car.brand}
                        </p>
                        <p className="font-display text-sm font-bold text-white">{car.model}</p>
                        <Link
                          to={`/cars/${car.slug}`}
                          onClick={() => setDrawerOpen(false)}
                          className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-red-400 hover:text-red-300"
                        >
                          View Details <ArrowRight className="h-3 w-3" />
                        </Link>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {rows.map((row) => (
                  <tr key={row.label} className="hover:bg-white/[0.02]">
                    <td className="py-3 pr-4 font-medium text-zinc-400">{row.label}</td>
                    {compareList.map((car) => (
                      <td key={car.id} className="py-3 px-3 font-medium text-zinc-100">
                        {row.render(car)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-6 flex justify-end gap-3">
              <Button variant="ghost" size="sm" onClick={clearCompare}>
                Clear All
              </Button>
              <Button variant="outline" size="sm" onClick={() => setDrawerOpen(false)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
