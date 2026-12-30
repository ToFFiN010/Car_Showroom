import { getRememberMePreference, setRememberMePreference } from '@/config/supabase';

export type ApiProvider = 'supabase' | 'django';

const rawProvider = import.meta.env.VITE_API_PROVIDER?.trim().toLowerCase();
export const API_PROVIDER: ApiProvider = rawProvider === 'django' ? 'django' : 'supabase';
export const isDjangoProvider = API_PROVIDER === 'django';

export const DJANGO_API_URL = (
  import.meta.env.VITE_DJANGO_API_URL?.trim() || 'http://127.0.0.1:8000/api/v1'
).replace(/\/+$/, '');

const ACCESS_KEY = 'autovogue_jwt_access';
const REFRESH_KEY = 'autovogue_jwt_refresh';

function activeStore(): Storage {
  return getRememberMePreference() ? window.localStorage : window.sessionStorage;
}

export function getAccessToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.sessionStorage.getItem(ACCESS_KEY) || window.localStorage.getItem(ACCESS_KEY);
}

export function getRefreshToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.sessionStorage.getItem(REFRESH_KEY) || window.localStorage.getItem(REFRESH_KEY);
}

export function saveJwtTokens(access: string, refresh?: string, rememberMe?: boolean): void {
  if (typeof window === 'undefined') return;
  if (typeof rememberMe === 'boolean') {
    setRememberMePreference(rememberMe);
  }
  const store = activeStore();
  const other = store === window.localStorage ? window.sessionStorage : window.localStorage;
  store.setItem(ACCESS_KEY, access);
  other.removeItem(ACCESS_KEY);
  if (refresh) {
    store.setItem(REFRESH_KEY, refresh);
    other.removeItem(REFRESH_KEY);
  }
}

export function clearJwtTokens(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(ACCESS_KEY);
  window.localStorage.removeItem(REFRESH_KEY);
  window.sessionStorage.removeItem(ACCESS_KEY);
  window.sessionStorage.removeItem(REFRESH_KEY);
}

function extractErrorMessage(body: unknown, status: number): string {
  if (body && typeof body === 'object') {
    const obj = body as Record<string, unknown>;
    if (typeof obj.detail === 'string') return obj.detail;
    const firstKey = Object.keys(obj)[0];
    if (firstKey) {
      const val = obj[firstKey];
      if (Array.isArray(val) && val.length > 0) return String(val[0]);
      if (typeof val === 'string') return val;
    }
  }
  return `Request failed with status ${status}.`;
}

let refreshInFlight: Promise<boolean> | null = null;

async function tryRefreshAccessToken(): Promise<boolean> {
  const refresh = getRefreshToken();
  if (!refresh) return false;
  if (refreshInFlight) return refreshInFlight;

  refreshInFlight = (async () => {
    try {
      const res = await fetch(`${DJANGO_API_URL}/auth/token/refresh/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh }),
      });
      if (!res.ok) {
        clearJwtTokens();
        return false;
      }
      const data = (await res.json()) as { access?: string; refresh?: string };
      if (!data.access) {
        clearJwtTokens();
        return false;
      }
      saveJwtTokens(data.access, data.refresh);
      return true;
    } catch {
      return false;
    } finally {
      refreshInFlight = null;
    }
  })();

  return refreshInFlight;
}

export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
  status: number;
}

export async function djangoFetch<T>(
  path: string,
  init: RequestInit = {},
  options: { auth?: boolean; retryOn401?: boolean } = {}
): Promise<ApiResponse<T>> {
  const { auth = true, retryOn401 = true } = options;
  const headers = new Headers(init.headers);
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (auth) {
    const token = getAccessToken();
    if (token) headers.set('Authorization', `Bearer ${token}`);
  }

  let res: Response;
  try {
    res = await fetch(`${DJANGO_API_URL}${path}`, { ...init, headers });
  } catch {
    return {
      data: null,
      error: `Unable to reach Django API at ${DJANGO_API_URL}. Make sure the Django server is running.`,
      status: 0,
    };
  }

  if (res.status === 401 && auth && retryOn401 && getRefreshToken()) {
    const refreshed = await tryRefreshAccessToken();
    if (refreshed) {
      return djangoFetch<T>(path, init, { auth, retryOn401: false });
    }
  }

  if (res.status === 204) {
    return { data: null, error: null, status: 204 };
  }

  let body: unknown = null;
  try {
    body = await res.json();
  } catch {
    body = null;
  }

  if (!res.ok) {
    return { data: null, error: extractErrorMessage(body, res.status), status: res.status };
  }

  return { data: body as T, error: null, status: res.status };
}
