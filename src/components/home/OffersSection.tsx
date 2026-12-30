import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Check, Copy, Sparkles } from 'lucide-react';
import type { ShowroomOffer } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { toWebpSrc } from '@/components/ui/MotionPrimitives';
import { EnquiryForm } from '@/components/forms/EnquiryForm';
import { formatReadableDate } from '@/utils/format';
import { useToast } from '@/hooks/useToast';

interface OffersSectionProps {
  offers: ShowroomOffer[];
  limit?: number;
}

export function OffersSection({ offers, limit }: OffersSectionProps) {
  const { success } = useToast();
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [selectedOffer, setSelectedOffer] = useState<ShowroomOffer | null>(null);

  const displayed = limit ? offers.slice(0, limit) : offers;

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      success('Code copied', `${code} copied to clipboard.`);
      window.setTimeout(() => setCopiedCode(null), 2200);
    } catch {
      success('Offer code', `Mention ${code} when enquiring.`);
    }
  };

  return (
    <>
      <div className="grid gap-6 md:grid-cols-2">
        {displayed.map((offer, idx) => (
          <motion.article
            key={offer.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: idx * 0.06 }}
            className="group studio-card relative overflow-hidden rounded-2xl"
          >
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-zinc-950">
              <picture className="block h-full w-full">
                {toWebpSrc(offer.image) ? (
                  <source srcSet={toWebpSrc(offer.image)!} type="image/webp" />
                ) : null}
                <img
                  src={offer.image}
                  alt={offer.title}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </picture>
              <div className="absolute inset-0 bg-gradient-to-t from-[#0e0e12] via-[#0e0e12]/55 to-transparent" />
              <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                <Badge variant="crimson">
                  <Sparkles className="h-3 w-3" />
                  {offer.discountLabel}
                </Badge>
                <span className="rounded-full border border-white/15 bg-black/80 px-3 py-1 text-[10px] font-medium tracking-wider text-zinc-300 uppercase">
                  Valid till {formatReadableDate(offer.validUntil)}
                </span>
              </div>
            </div>

            <div className="p-6">
              <p className="text-[11px] font-semibold tracking-[0.18em] text-red-400 uppercase">
                {offer.subtitle}
              </p>
              <h3 className="mt-1.5 font-display text-2xl font-bold text-white">{offer.title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">{offer.description}</p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {offer.applicableBrands.map((brand) => (
                  <span
                    key={brand}
                    className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 text-[11px] text-zinc-300"
                  >
                    {brand}
                  </span>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-5">
                <button
                  type="button"
                  onClick={() => copyCode(offer.code)}
                  className="inline-flex items-center gap-2 rounded-xl border border-dashed border-white/25 bg-black/40 px-3.5 py-2 font-mono text-xs font-semibold tracking-wider text-white transition hover:border-red-500/60 cursor-pointer"
                >
                  <span>{offer.code}</span>
                  {copiedCode === offer.code ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-zinc-400" />
                  )}
                </button>
                <Button size="sm" onClick={() => setSelectedOffer(offer)}>
                  Claim Offer
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
              <p className="mt-3 text-[10px] text-zinc-500">{offer.terms}</p>
            </div>
          </motion.article>
        ))}
      </div>

      <Modal
        open={Boolean(selectedOffer)}
        onClose={() => setSelectedOffer(null)}
        title={selectedOffer ? `Claim: ${selectedOffer.title}` : ''}
        subtitle={
          selectedOffer
            ? `Code ${selectedOffer.code} • ${selectedOffer.discountLabel}`
            : ''
        }
      >
        {selectedOffer ? (
          <EnquiryForm
            enquiryType="Offer"
            defaultOfferCode={selectedOffer.code}
            defaultMessage={`I would like to claim the "${selectedOffer.title}" privilege (${selectedOffer.discountLabel}) using code ${selectedOffer.code}. Please share eligible inventory and next steps.`}
          />
        ) : null}
      </Modal>
    </>
  );
}
