import { cn } from '@/utils/cn';

interface AutoVogueLogoProps {
  className?: string;
  compact?: boolean;
}

export function AutoVogueLogo({ className, compact = false }: AutoVogueLogoProps) {
  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <span className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-red-500/35 bg-gradient-to-br from-red-600/25 via-zinc-900 to-black shadow-[0_0_20px_rgba(220,38,38,0.25)]">
        <svg
          viewBox="0 0 28 28"
          fill="none"
          aria-hidden="true"
          className="h-4.5 w-4.5"
        >
          <path
            d="M4.5 21L12.6 5.5H15.4L23.5 21H19.7L14 9.7L8.3 21H4.5Z"
            fill="#F8FAFC"
          />
          <path d="M9.6 18.2L14 14.5L18.4 18.2L14 22L9.6 18.2Z" fill="#EF4444" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-display text-[17px] font-bold tracking-[0.16em] text-white uppercase">
          Auto<span className="text-red-500">Vogue</span>
        </span>
        {!compact ? (
          <span className="mt-0.5 text-[9px] font-medium tracking-[0.28em] text-zinc-400 uppercase">
            Luxury Showroom
          </span>
        ) : null}
      </span>
    </span>
  );
}
