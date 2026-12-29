import { BadgePercent } from 'lucide-react';
import { useOffers } from '@/hooks/useVehicles';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { OffersSection } from '@/components/home/OffersSection';

export function OffersPage() {
  useDocumentTitle('Exclusive Offers — AutoVogue');
  const { offers } = useOffers();

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="mb-12 border-b border-white/[0.07] pb-8">
        <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.22em] text-red-400 uppercase">
          <BadgePercent className="h-4 w-4" />
          Curated Privileges
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
          Exclusive Offers
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-zinc-400">
          Copy any privilege code below or click <strong className="text-zinc-200">Claim Offer</strong>{' '}
          to submit a direct enquiry with our private client desk. Offers displayed are demo showcase
          privileges.
        </p>
      </div>

      <OffersSection offers={offers} />
    </div>
  );
}
