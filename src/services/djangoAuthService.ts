import {
  clearJwtTokens,
  djangoFetch,
  getRefreshToken,
  saveJwtTokens,
} from '@/config/api';
import type { UserProfile } from '@/types';

interface JwtAuthPayload {
  access: string;
  refresh: string;
  user: UserProfile;
}

export async function djangoLogin(
  email: string,
  password: string,
  rememberMe: boolean
): Promise<{ user: UserProfile | null; error: string | null }> {
  const res = await djangoFetch<JwtAuthPayload>(
    '/auth/login/',
    {
      method: 'POST',
      body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
    },
    { auth: false, retryOn401: false }
  );

  if (res.error || !res.data) {
    return { user: null, error: res.error ?? 'Unable to sign in.' };
  }

  saveJwtTokens(res.data.access, res.data.refresh, rememberMe);
  return { user: res.data.user, error: null };
}

export async function djangoRegister(params: {
  fullName: string;
  email: string;
  phone?: string;
  password: string;
}): Promise<{ user: UserProfile | null; error: string | null }> {
  const res = await djangoFetch<JwtAuthPayload>(
    '/auth/register/',
    {
      method: 'POST',
      body: JSON.stringify({
        fullName: params.fullName.trim(),
        email: params.email.trim().toLowerCase(),
        phone: params.phone?.trim() ?? '',
        password: params.password,
      }),
    },
    { auth: false, retryOn401: false }
  );

  if (res.error || !res.data) {
    return { user: null, error: res.error ?? 'Unable to create account.' };
  }

  saveJwtTokens(res.data.access, res.data.refresh, true);
  return { user: res.data.user, error: null };
}

export async function djangoLogout(): Promise<{ error: string | null }> {
  const refresh = getRefreshToken();
  if (refresh) {
    await djangoFetch('/auth/logout/', {
      method: 'POST',
      body: JSON.stringify({ refresh }),
    });
  }
  clearJwtTokens();
  return { error: null };
}

export async function djangoGetMe(): Promise<{ user: UserProfile | null; error: string | null }> {
  const res = await djangoFetch<UserProfile>('/auth/me/');
  if (res.error || !res.data) {
    if (res.status === 401 || res.status === 403) {
      clearJwtTokens();
    }
    return { user: null, error: res.error };
  }
  return { user: res.data, error: null };
}

export async function djangoUpdateMe(
  updates: Pick<UserProfile, 'fullName' | 'phone' | 'city' | 'preferredBrand'>
): Promise<{ user: UserProfile | null; error: string | null }> {
  const res = await djangoFetch<UserProfile>('/auth/me/', {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
  return { user: res.data, error: res.error };
}

export async function djangoRequestPasswordReset(
  email: string
): Promise<{ error: string | null; message?: string }> {
  const res = await djangoFetch<{ detail?: string }>(
    '/auth/password-reset/',
    {
      method: 'POST',
      body: JSON.stringify({ email: email.trim().toLowerCase() }),
    },
    { auth: false, retryOn401: false }
  );
  if (res.error) return { error: res.error };
  return {
    error: null,
    message:
      res.data?.detail ||
      'If an account exists for that email address, we have sent password reset instructions.',
  };
}

export async function djangoConfirmPasswordReset(
  uid: string,
  token: string,
  password: string
): Promise<{ error: string | null; message?: string }> {
  const res = await djangoFetch<{ detail?: string }>(
    '/auth/password-reset/confirm/',
    {
      method: 'POST',
      body: JSON.stringify({ uid, token, password }),
    },
    { auth: false, retryOn401: false }
  );
  if (res.error) return { error: res.error };
  return { error: null, message: res.data?.detail || 'Password updated successfully.' };
}
