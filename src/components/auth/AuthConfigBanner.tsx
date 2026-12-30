import { AlertTriangle, Terminal } from 'lucide-react';
import { isDjangoProvider } from '@/config/api';
import { isSupabaseConfigured } from '@/config/supabase';

export function AuthConfigBanner() {
  if (isDjangoProvider || isSupabaseConfigured) return null;

  return (
    <div
      role="status"
      className="mb-6 rounded-xl border border-amber-500/35 bg-amber-950/30 p-4 text-left"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
        <div className="min-w-0 flex-1 space-y-1.5">
          <p className="text-xs font-semibold tracking-wide text-amber-200 uppercase">
            Supabase Environment Required
          </p>
          <p className="text-xs leading-relaxed text-amber-100/80">
            AutoVogue enforces real Supabase authentication with zero mock bypasses. To sign in or
            register, copy <code className="rounded bg-black/40 px-1 py-0.5 font-mono">.env.example</code>{' '}
            to <code className="rounded bg-black/40 px-1 py-0.5 font-mono">.env.local</code>, add
            your project credentials, and run{' '}
            <code className="rounded bg-black/40 px-1 py-0.5 font-mono">supabase/schema.sql</code>.
          </p>
          <div className="flex items-center gap-2 pt-1 font-mono text-[11px] text-amber-300/90">
            <Terminal className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">VITE_SUPABASE_URL • VITE_SUPABASE_PUBLISHABLE_KEY</span>
          </div>
        </div>
      </div>
    </div>
  );
}
