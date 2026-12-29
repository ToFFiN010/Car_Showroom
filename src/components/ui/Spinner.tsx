import { cn } from '@/utils/cn';

export function Spinner({ className, size = 'md' }: { className?: string; size?: 'sm' | 'md' | 'lg' }) {
  const sizes = {
    sm: 'h-4 w-4 border-2',
    md: 'h-5 w-5 border-2',
    lg: 'h-8 w-8 border-[3px]',
  };
  return (
    <span
      role="status"
      aria-label="Loading"
      className={cn(
        'inline-block animate-spin rounded-full border-white/25 border-t-red-500',
        sizes[size],
        className
      )}
    />
  );
}

export function FullScreenLoader({ label = 'Loading...' }: { label?: string }) {
  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-[#070709] px-6 text-center">
      <div className="relative mb-6 flex h-16 w-16 items-center justify-center">
        <div className="absolute inset-0 animate-ping rounded-full bg-red-600/15" />
        <div className="h-12 w-12 animate-spin rounded-full border-2 border-zinc-800 border-t-red-600" />
      </div>
      <p className="font-display text-lg font-semibold tracking-[0.18em] text-white uppercase">
        Auto<span className="text-red-500">Vogue</span>
      </p>
      <p className="mt-2 text-sm text-zinc-400">{label}</p>
    </div>
  );
}
