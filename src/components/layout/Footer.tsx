import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { AutoVogueLogo } from '@/components/brand/AutoVogueLogo';
import { subscribeNewsletter } from '@/services/enquiryService';
import { isValidEmail } from '@/utils/format';
import { useToast } from '@/hooks/useToast';
import { SHOWROOM_LOCATIONS } from '@/data/showroomData';

export function Footer() {
  const { success, error: showError, info } = useToast();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e: FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      showError('Invalid email', 'Please enter a valid email address for showroom updates.');
      return;
    }
    setSubmitting(true);
    const res = await subscribeNewsletter(email);
    setSubmitting(false);
    if (res.error) {
      info('Subscription notice', res.error);
      return;
    }
    setEmail('');
    success('Subscribed', 'You will receive private AutoVogue launch invitations.');
  };

  return (
    <footer className="relative z-20 border-t border-white/[0.07] bg-[#050507] text-zinc-400">
      <div className="h-[1px] w-full red-glow-line opacity-60" />

      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand column */}
          <div className="lg:col-span-4 space-y-5">
            <AutoVogueLogo />
            <p className="max-w-sm text-sm leading-relaxed text-zinc-400">
              India’s premier luxury automotive gallery curating iconic sports coupes, flagship
              electric grand tourers, and commanding SUVs under one architectural roof.
            </p>
            <div className="inline-flex items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-[11px] text-zinc-400">
              <ShieldCheck className="h-4 w-4 shrink-0 text-red-400" />
              <span>Demo showroom inventory displayed for evaluation until live records are seeded.</span>
            </div>
          </div>

          {/* Showroom links */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-5">
            <div>
              <h3 className="mb-4 text-xs font-semibold tracking-[0.18em] text-white uppercase">
                Showroom
              </h3>
              <ul className="space-y-2.5 text-sm">
                {[
                  { label: 'Home', to: '/home' },
                  { label: 'Explore Cars', to: '/cars' },
                  { label: 'New Arrivals', to: '/new-arrivals' },
                  { label: 'Exclusive Offers', to: '/offers' },
                  { label: 'Book Test Drive', to: '/test-drive' },
                ].map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className="transition hover:text-white">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="mb-4 text-xs font-semibold tracking-[0.18em] text-white uppercase">
                Ownership
              </h3>
              <ul className="space-y-2.5 text-sm">
                {[
                  { label: 'Services & Care', to: '/services' },
                  { label: 'About AutoVogue', to: '/about' },
                  { label: 'Contact Galleries', to: '/contact' },
                  { label: 'My Account', to: '/account' },
                ].map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className="transition hover:text-white">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="mb-4 text-xs font-semibold tracking-[0.18em] text-white uppercase">
                Flagship Desk
              </h3>
              <ul className="space-y-3 text-xs">
                <li className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-400" />
                  <span>{SHOWROOM_LOCATIONS[0].address}</span>
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 shrink-0 text-red-400" />
                  <a href="tel:+912268409100" className="hover:text-white">
                    {SHOWROOM_LOCATIONS[0].phone}
                  </a>
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 shrink-0 text-red-400" />
                  <a href="mailto:concierge@autovogue.in" className="hover:text-white">
                    concierge@autovogue.in
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Private Dispatch newsletter */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs font-semibold tracking-[0.18em] text-white uppercase">
              Private Dispatches
            </h3>
            <p className="text-xs leading-relaxed text-zinc-400">
              Receive priority invitations to unveiled allocations, track days, and seasonal finance
              privileges.
            </p>
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                aria-label="Newsletter email address"
                className="h-10 min-w-0 flex-1 rounded-xl border border-white/10 bg-zinc-950 px-3 text-xs text-white placeholder:text-zinc-500 focus:border-red-500/70 focus:outline-none"
              />
              <button
                type="submit"
                disabled={submitting}
                aria-label="Subscribe to newsletter"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-600 text-white transition hover:bg-red-500 disabled:opacity-50 cursor-pointer"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/[0.06] pt-8 text-xs text-zinc-500 sm:flex-row">
          <p>© {new Date().getFullYear()} AutoVogue Motors Pvt. Ltd. All rights reserved.</p>
          <p className="text-center sm:text-right">
            Prices shown are indicative ex-showroom INR demo figures. Verify exact on-road quotes with a showroom advisor.
          </p>
        </div>
      </div>
    </footer>
  );
}
