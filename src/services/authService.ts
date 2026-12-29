import {
  isGoogleAuthEnabled,
  isSupabaseConfigured,
  setRememberMePreference,
  supabase,
  SUPABASE_CONFIG_HINT,
} from '@/config/supabase';
import type { AuthError, Session, User } from '@supabase/supabase-js';

export interface AuthActionResult {
  error: string | null;
  message?: string;
}

const AUTH_ROUTES = ['/login', '/signup', '/forgot-password', '/auth/callback'];

/**
 * Ensures post-login redirects only ever target safe same-origin internal paths.
 * Blocks protocol-relative (`//evil.com`), absolute URLs, and auth-loop paths.
 */
export function safeInternalRedirect(candidate: string | null | undefined, fallback = '/home'): string {
  if (!candidate || typeof candidate !== 'string') return fallback;
  const trimmed = candidate.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.startsWith('/\\')) {
    return fallback;
  }
  const pathOnly = trimmed.split('?')[0].split('#')[0];
  if (AUTH_ROUTES.includes(pathOnly)) return fallback;
  try {
    const parsed = new URL(trimmed, window.location.origin);
    if (parsed.origin !== window.location.origin) return fallback;
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return fallback;
  }
}

function formatAuthError(error: AuthError | Error | unknown): string {
  if (!error) return 'An unexpected authentication error occurred.';
  const raw =
    typeof error === 'object' && error !== null && 'message' in error
      ? String((error as { message: unknown }).message)
      : String(error);

  const lower = raw.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'Incorrect email or password. Please verify your credentials and try again.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Please confirm your email address using the verification link we sent you before signing in.';
  }
  if (lower.includes('user already registered')) {
    return 'An account with this email already exists. Try signing in or resetting your password.';
  }
  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return 'Too many attempts. Please wait a minute and try again.';
  }
  if (lower.includes('provider is not enabled') || lower.includes('unsupported provider')) {
    return 'Google sign-in is not enabled yet in your Supabase project. Enable it under Authentication -> Providers -> Google.';
  }
  if (lower.includes('password should be') || lower.includes('weak password') || lower.includes('pwned')) {
    return 'Please choose a stronger, unique password (8+ characters with mixed case, numbers, and symbols).';
  }
  return raw;
}

function requireSupabase() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(SUPABASE_CONFIG_HINT);
  }
  return supabase;
}

export async function getCurrentSession(): Promise<Session | null> {
  if (!isSupabaseConfigured || !supabase) return null;
  const { data, error } = await supabase.auth.getSession();
  if (error) {
    console.error('Failed to read Supabase session:', error.message);
    return null;
  }
  return data.session;
}

/**
 * Verifies the active session against the Supabase Auth server using getUser().
 * Detects server-side revocations, bans, or deleted users that local getSession() cannot see.
 */
export async function verifyAuthenticatedUser(): Promise<{ user: User | null; invalid: boolean }> {
  if (!isSupabaseConfigured || !supabase) return { user: null, invalid: false };
  const { data, error } = await supabase.auth.getUser();
  if (error) {
    const status = (error as { status?: number }).status;
    // Clear stale local session only on explicit auth rejections (401/403), not transient offline errors.
    const isAuthRejection =
      status === 401 ||
      status === 403 ||
      error.message.toLowerCase().includes('invalid') ||
      error.message.toLowerCase().includes('not found') ||
      error.message.toLowerCase().includes('expired');
    return { user: null, invalid: isAuthRejection };
  }
  return { user: data.user, invalid: false };
}

export async function signInWithEmail(
  email: string,
  password: string,
  rememberMe: boolean
): Promise<{ user: User | null; session: Session | null; error: string | null }> {
  try {
    const client = requireSupabase();
    setRememberMePreference(rememberMe);
    const { data, error } = await client.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    if (error) return { user: null, session: null, error: formatAuthError(error) };
    return { user: data.user, session: data.session, error: null };
  } catch (err) {
    return { user: null, session: null, error: formatAuthError(err) };
  }
}

export async function signUpWithEmail(params: {
  fullName: string;
  email: string;
  phone?: string;
  password: string;
}): Promise<{ user: User | null; needsEmailConfirmation: boolean; error: string | null }> {
  try {
    const client = requireSupabase();
    const { data, error } = await client.auth.signUp({
      email: params.email.trim().toLowerCase(),
      password: params.password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
        data: {
          full_name: params.fullName.trim(),
          phone: params.phone?.trim() ?? '',
        },
      },
    });
    if (error) {
      return { user: null, needsEmailConfirmation: false, error: formatAuthError(error) };
    }
    const needsEmailConfirmation = Boolean(data.user && !data.session);
    return { user: data.user, needsEmailConfirmation, error: null };
  } catch (err) {
    return { user: null, needsEmailConfirmation: false, error: formatAuthError(err) };
  }
}

export async function signInWithGoogle(): Promise<AuthActionResult> {
  if (!isGoogleAuthEnabled) {
    return { error: 'Google authentication is disabled via environment configuration.' };
  }
  try {
    const client = requireSupabase();
    setRememberMePreference(true);
    const { error } = await client.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        queryParams: {
          access_type: 'offline',
          prompt: 'select_account',
        },
      },
    });
    if (error) return { error: formatAuthError(error) };
    return { error: null, message: 'Redirecting to Google...' };
  } catch (err) {
    return { error: formatAuthError(err) };
  }
}

export async function requestPasswordReset(email: string): Promise<AuthActionResult> {
  try {
    const client = requireSupabase();
    const { error } = await client.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) return { error: formatAuthError(error) };
    // Intentionally neutral message to prevent user enumeration
    return {
      error: null,
      message:
        'If an account exists for that email address, we have sent password reset instructions.',
    };
  } catch (err) {
    return { error: formatAuthError(err) };
  }
}

export async function updateUserPassword(newPassword: string): Promise<AuthActionResult> {
  try {
    const client = requireSupabase();
    const { error } = await client.auth.updateUser({ password: newPassword });
    if (error) return { error: formatAuthError(error) };
    return { error: null, message: 'Your password has been updated successfully.' };
  } catch (err) {
    return { error: formatAuthError(err) };
  }
}

/**
 * Signs out the current browser session only (`scope: 'local'`), preventing
 * unintended refresh-token revocation across other signed-in devices/tabs.
 */
export async function signOutUser(scope: 'local' | 'global' = 'local'): Promise<AuthActionResult> {
  if (!isSupabaseConfigured || !supabase) return { error: null };
  try {
    const { error } = await supabase.auth.signOut({ scope });
    if (error) return { error: formatAuthError(error) };
    return {
      error: null,
      message:
        scope === 'global'
          ? 'Signed out from all devices securely.'
          : 'You have been signed out securely.',
    };
  } catch (err) {
    return { error: formatAuthError(err) };
  }
}
