import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '@/utils/cn';
import { Spinner } from '@/components/ui/Spinner';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  fullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      loading = false,
      fullWidth = false,
      disabled,
      children,
      type = 'button',
      ...props
    },
    ref
  ) => {
    const base =
      'av-btn relative overflow-hidden inline-flex items-center justify-center gap-2 font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070709] disabled:cursor-not-allowed disabled:opacity-55 cursor-pointer select-none whitespace-nowrap';

    const variants = {
      primary:
        'av-btn-sheen bg-red-600 text-white shadow-[0_8px_28px_-8px_rgba(220,38,38,0.65)] hover:-translate-y-0.5 hover:bg-red-500 hover:shadow-[0_14px_34px_-8px_rgba(239,68,68,0.75)] active:translate-y-0 active:scale-[0.985]',
      secondary:
        'av-btn-sheen bg-white text-zinc-950 hover:-translate-y-0.5 hover:bg-zinc-200 active:translate-y-0 active:scale-[0.985]',
      outline:
        'av-btn-sheen border border-white/15 bg-black/50 text-white hover:-translate-y-0.5 hover:border-white/35 hover:bg-white/[0.1] active:translate-y-0 active:scale-[0.985]',
      ghost:
        'bg-transparent text-zinc-300 hover:bg-white/[0.07] hover:text-white',
      danger:
        'border border-red-500/35 bg-red-950/50 text-red-200 hover:bg-red-900/60 hover:text-white',
    };

    const sizes = {
      sm: 'h-9 rounded-lg px-3.5 text-xs tracking-wide',
      md: 'h-11 rounded-xl px-5 text-sm',
      lg: 'h-12 rounded-xl px-7 text-sm font-semibold tracking-wide',
    };

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        className={cn(base, variants[variant], sizes[size], fullWidth && 'w-full', className)}
        {...props}
      >
        {loading ? <Spinner size="sm" className="border-white/30 border-t-white" /> : null}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
