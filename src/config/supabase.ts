import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const REMEMBER_ME_KEY = 'autovogue_remember_me';

const rawUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? '';
// Prefer the modern publishable key (sb_publishable_...), falling back to legacy anon key
const rawPublicKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ||
  import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ||
  '';

function isValidSupabaseUrl(url: string): boolean {
  if (!url || url.includes('your-project-ref')) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function isValidPublicKey(key: string): boolean {
  return Boolean(
    key &&
      key.length > 20 &&
      !key.includes('your-supabase-anon') &&
      !key.includes('your-publishable-key')
  );
}

export const isSupabaseConfigured = isValidSupabaseUrl(rawUrl) && isValidPublicKey(rawPublicKey);

export const isGoogleAuthEnabled = import.meta.env.VITE_ENABLE_GOOGLE_AUTH !== 'false';

export function getRememberMePreference(): boolean {
  if (typeof window === 'undefined') return true;
  const saved = window.localStorage.getItem(REMEMBER_ME_KEY);
  return saved === null ? true : saved === 'true';
}

export function setRememberMePreference(remember: boolean): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(REMEMBER_ME_KEY, String(remember));
}

/**
 * Dynamic storage adapter enabling real "Remember Me" session persistence.
 * - Remember Me ON  -> persists Supabase session in localStorage across restarts.
 * - Remember Me OFF -> keeps Supabase session in sessionStorage for this browser tab only.
 */
const authStorageAdapter = {
  getItem: (key: string): string | null => {
    if (typeof window === 'undefined') return null;
    const fromSession = window.sessionStorage.getItem(key);
    if (fromSession !== null) return fromSession;
    return window.localStorage.getItem(key);
  },
  setItem: (key: string, value: string): void => {
    if (typeof window === 'undefined') return;
    if (getRememberMePreference()) {
      window.localStorage.setItem(key, value);
      window.sessionStorage.removeItem(key);
    } else {
      window.sessionStorage.setItem(key, value);
      window.localStorage.removeItem(key);
    }
  },
  removeItem: (key: string): void => {
    if (typeof window === 'undefined') return;
    window.localStorage.removeItem(key);
    window.sessionStorage.removeItem(key);
  },
};

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(rawUrl, rawPublicKey, {
      auth: {
        storage: authStorageAdapter,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export const SUPABASE_CONFIG_HINT =
  'Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to your .env.local file (see .env.example) and restart the dev server to enable live Supabase authentication.';
