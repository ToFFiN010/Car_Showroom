import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Sparkles, KeyRound } from 'lucide-react';
import { AutoVogueLogo } from '@/components/brand/AutoVogueLogo';

interface AuthLayoutProps {
  children: ReactNode;
  title: string;
  subtitle: string;
}

const highlights = [
  { icon: ShieldCheck, label: 'Encrypted Supabase Auth' },
  { icon: Sparkles, label: 'Curated Luxury Portfolio' },
  { icon: KeyRound, label: 'Private Concierge Booking' },
];

export function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
  return (
    <div className="min-h-screen w-full bg-[#070709] text-zinc-100 lg:grid lg:grid-cols-12">
      {/* Left editorial showcase panel */}
      <aside className="relative hidden overflow-hidden border-r border-white/[0.06] bg-black lg:col-span-6 lg:flex lg:flex-col lg:justify-between xl:col-span-7">
        <img
          src="/images/auth-showroom.jpg"
          alt="AutoVogue dark obsidian luxury sports coupe"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-black/45 to-black/70" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-transparent to-[#070709]" />
        <div className="absolute bottom-0 left-0 h-[2px] w-full red-glow-line opacity-80" />

        <div className="relative z-10 flex items-center justify-between p-10 xl:p-14">
          <AutoVogueLogo />
          <span className="rounded-full border border-white/15 bg-black/45 px-3.5 py-1.5 text-[11px] font-medium tracking-[0.2em] text-zinc-300 uppercase backdrop-blur-md">
            Mumbai • Delhi NCR • Bengaluru
          </span>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 max-w-xl p-10 xl:p-14"
        >
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-red-500/30 bg-red-950/35 px-3 py-1 text-[11px] font-medium tracking-[0.2em] text-red-300 uppercase backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
            Private Client Access
          </div>
          <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-white xl:text-5xl">
            Curated machines.
            <br />
            <span className="text-zinc-400">Effortless ownership.</span>
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-zinc-300/85 xl:text-base">
            Enter AutoVogue to explore flagship performance coupes, electric grand tourers, and
            bespoke SUVs — compare specifications, calculate financing, and schedule private test
            drives.
          </p>

          <div className="mt-8 grid grid-cols-3 gap-3">
            {highlights.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="rounded-xl border border-white/10 bg-black/45 p-3.5 backdrop-blur-xl"
                >
                  <Icon className="mb-2 h-4 w-4 text-red-400" />
                  <p className="text-[11px] font-medium leading-snug text-zinc-200">{item.label}</p>
                </div>
              );
            })}
          </div>
        </motion.div>
      </aside>

      {/* Right auth form panel */}
      <main className="relative flex min-h-screen flex-col items-center justify-center px-5 py-10 sm:px-8 lg:col-span-6 lg:px-12 xl:col-span-5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-red-600/[0.08] blur-[100px]"
        />

        <div className="relative z-10 w-full max-w-[430px]">
          <div className="mb-8 flex justify-center lg:hidden">
            <AutoVogueLogo />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="glass-panel rounded-2xl p-7 shadow-[0_24px_80px_rgba(0,0,0,0.65)] sm:p-8"
          >
            <div className="mb-6">
              <h2 className="font-display text-2xl font-bold tracking-tight text-white">{title}</h2>
              <p className="mt-1.5 text-sm text-zinc-400">{subtitle}</p>
            </div>
            {children}
          </motion.div>

          <p className="mt-6 text-center text-[11px] text-zinc-500">
            Protected by Supabase Authentication • © {new Date().getFullYear()} AutoVogue Motors
          </p>
        </div>
      </main>
    </div>
  );
}
