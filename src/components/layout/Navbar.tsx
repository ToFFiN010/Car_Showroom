import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { LogOut, Menu, Scale, User, X } from 'lucide-react';
import { AutoVogueLogo } from '@/components/brand/AutoVogueLogo';
import { useAuth } from '@/auth/AuthContext';
import { useCompare } from '@/hooks/useCompare';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { useToast } from '@/hooks/useToast';
import { cn } from '@/utils/cn';

const NAV_LINKS = [
  { to: '/home', label: 'Home' },
  { to: '/cars', label: 'Explore Cars' },
  { to: '/new-arrivals', label: 'New Arrivals' },
  { to: '/offers', label: 'Offers' },
  { to: '/services', label: 'Services' },
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact' },
];

export function Navbar() {
  const { logout, profile, user } = useAuth();
  const { compareList, setDrawerOpen } = useCompare();
  const { isCinematic } = useSiteSettings();
  const { success, error: showError } = useToast();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const handleLogout = async () => {
    setLoggingOut(true);
    const res = await logout();
    setLoggingOut(false);
    setMobileOpen(false);
    if (res.error) {
      showError('Sign out failed', res.error);
      return;
    }
    success('Signed out', 'See you soon at AutoVogue.');
    navigate('/login', { replace: true });
  };

  const displayName =
    profile?.fullName?.split(' ')[0] ||
    user?.email?.split('@')[0] ||
    'Account';

  return (
    <>
      <header
        className={cn(
          'fixed top-0 right-0 left-0 z-50 transition-all duration-300',
          scrolled
            ? isCinematic
              ? 'border-b border-white/[0.1] bg-black/92 shadow-[0_14px_40px_rgba(0,0,0,0.85)] backdrop-blur-sm'
              : 'glass-nav shadow-[0_12px_40px_rgba(0,0,0,0.55)]'
            : isCinematic
            ? 'border-b border-white/[0.06] bg-gradient-to-b from-black/92 via-black/60 to-transparent'
            : 'border-b border-white/[0.04] bg-gradient-to-b from-black/85 via-black/45 to-transparent'
        )}
      >
        {scrolled && isCinematic ? (
          <div aria-hidden="true" className="absolute right-0 bottom-0 left-0 h-[1px] red-glow-line opacity-90" />
        ) : null}
        <div className="mx-auto flex h-18 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link
            to="/home"
            className="shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/70 rounded-lg"
          >
            <AutoVogueLogo />
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex xl:gap-2">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'relative whitespace-nowrap rounded-lg px-2.5 py-2 font-medium transition-colors xl:px-3',
                    isCinematic ? 'text-[11px] tracking-[0.14em] uppercase' : 'text-[12.5px] tracking-wide xl:text-[13px]',
                    isActive ? 'text-white' : 'text-zinc-400 hover:text-white'
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    {isActive ? (
                      <motion.span
                        layoutId="nav-active-indicator"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute right-2.5 bottom-0 left-2.5 h-[2px] rounded-full bg-red-500"
                      />
                    ) : null}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="hidden shrink-0 items-center gap-2 lg:flex">
            {compareList.length > 0 ? (
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-500/40 bg-red-950/40 px-3 text-xs font-medium text-red-200 transition hover:bg-red-900/50 cursor-pointer whitespace-nowrap"
              >
                <Scale className="h-3.5 w-3.5" />
                <span>Compare ({compareList.length})</span>
              </button>
            ) : null}

            <NavLink
              to="/account"
              className={({ isActive }) =>
                cn(
                  'inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-xs font-medium transition whitespace-nowrap',
                  isActive
                    ? 'border-red-500/50 bg-red-600/15 text-white'
                    : 'border-white/10 bg-white/[0.04] text-zinc-200 hover:border-white/25 hover:bg-white/[0.08]'
                )
              }
            >
              <User className="h-3.5 w-3.5 text-red-400" />
              <span className="max-w-[96px] truncate">My Account</span>
              <span className="hidden text-[10px] text-zinc-400 xl:inline">({displayName})</span>
            </NavLink>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/10 bg-transparent px-3 text-xs font-medium text-zinc-300 transition hover:border-red-500/45 hover:bg-red-950/35 hover:text-white disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{loggingOut ? 'Exiting...' : 'Logout'}</span>
            </button>
          </div>

          {/* Mobile Controls */}
          <div className="flex items-center gap-2 lg:hidden">
            {compareList.length > 0 ? (
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Open comparison"
                className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-red-500/40 bg-red-950/40 text-red-200 cursor-pointer"
              >
                <Scale className="h-4 w-4" />
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white">
                  {compareList.length}
                </span>
              </button>
            ) : null}

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-white transition hover:bg-white/10 cursor-pointer"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen ? (
          <div className="fixed inset-0 z-[60] lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="absolute top-0 right-0 bottom-0 flex w-full max-w-[320px] flex-col border-l border-white/10 bg-[#0b0b0f] shadow-2xl"
            >
              <div className="flex h-18 items-center justify-between border-b border-white/[0.07] px-5">
                <AutoVogueLogo compact />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-zinc-300 hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-5">
                <nav className="flex flex-col gap-1">
                  {NAV_LINKS.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition',
                          isActive
                            ? 'border border-red-500/30 bg-red-600/15 text-white'
                            : 'text-zinc-300 hover:bg-white/[0.06] hover:text-white'
                        )
                      }
                    >
                      {item.label}
                    </NavLink>
                  ))}
                  <div className="my-3 h-px bg-white/[0.08]" />
                  <NavLink
                    to="/account"
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-medium transition',
                        isActive
                          ? 'border border-red-500/30 bg-red-600/15 text-white'
                          : 'text-zinc-300 hover:bg-white/[0.06] hover:text-white'
                      )
                    }
                  >
                    <User className="h-4 w-4 text-red-400" />
                    My Account
                  </NavLink>
                </nav>
              </div>

              <div className="border-t border-white/[0.07] p-4 space-y-3">
                <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5">
                  <p className="text-[11px] text-zinc-500 uppercase tracking-wider">Signed in as</p>
                  <p className="truncate text-xs font-medium text-white">{user?.email}</p>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-red-500/35 bg-red-950/40 text-sm font-medium text-red-200 transition hover:bg-red-900/55 hover:text-white cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  {loggingOut ? 'Signing out...' : 'Logout'}
                </button>
              </div>
            </motion.aside>
          </div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
