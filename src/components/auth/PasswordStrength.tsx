import { getPasswordStrength } from '@/utils/format';
import { cn } from '@/utils/cn';

export function PasswordStrength({ password }: { password: string }) {
  const { score, label, colorClass } = getPasswordStrength(password);
  if (!password) return null;

  return (
    <div className="mt-2 space-y-1">
      <div className="grid grid-cols-4 gap-1.5">
        {[1, 2, 3, 4].map((step) => (
          <div
            key={step}
            className={cn(
              'h-1 rounded-full transition-colors duration-300',
              step <= score ? colorClass : 'bg-zinc-800'
            )}
          />
        ))}
      </div>
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-zinc-500">Use 8+ chars with uppercase, numbers &amp; symbols</span>
        <span
          className={cn(
            'font-medium',
            score <= 1 ? 'text-red-400' : score === 2 ? 'text-amber-400' : 'text-emerald-400'
          )}
        >
          {label}
        </span>
      </div>
    </div>
  );
}
