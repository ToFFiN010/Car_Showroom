import { cn } from '@/utils/cn';

interface AutoVogueLogoProps {
  className?: string;
  compact?: boolean;
}

export function AutoVogueLogo({ className, compact = false }: AutoVogueLogoProps) {
  return (
    <span className={cn('inline-flex shrink-0 items-center select-none', className)}>
      <picture className="block">
        <source srcSet="/images/toffs-logo.webp" type="image/webp" />
        <img
          src="/images/toffs-logo.png"
          alt="TOFF'S Luxury Motors"
          width={1004}
          height={390}
          decoding="async"
          className={cn(
            'w-auto object-contain object-left',
            compact ? 'h-10 sm:h-11' : 'h-11 sm:h-[52px] lg:h-[56px]'
          )}
        />
      </picture>
    </span>
  );
}
