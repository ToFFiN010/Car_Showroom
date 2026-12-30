import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { djangoFetch } from '@/config/api';
import type { SiteSettings } from '@/types';

const UI_MODE_STORAGE_KEY = 'autovogue_ui_mode';
const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  cinematicEnabled: true,
  cinematicDefault: true,
  heroHeadline: 'Drive the Future.',
  accentColor: '#dc2626',
};

type UiMode = 'normal' | 'cinematic';

function readStoredMode(): UiMode | null {
  if (typeof window === 'undefined') return null;
  try {
    const val = window.localStorage.getItem(UI_MODE_STORAGE_KEY);
    return val === 'cinematic' || val === 'normal' ? val : null;
  } catch {
    return null;
  }
}

function writeStoredMode(mode: UiMode): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(UI_MODE_STORAGE_KEY, mode);
  } catch {
    // Ignore storage quota or privacy-mode errors cleanly
  }
}

function sanitizeHexColor(raw: unknown): string {
  return typeof raw === 'string' && HEX_COLOR_RE.test(raw.trim())
    ? raw.trim()
    : DEFAULT_SITE_SETTINGS.accentColor;
}

function hexToRgbTriplet(hex: string): string {
  const clean = sanitizeHexColor(hex).slice(1);
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `${r}, ${g}, ${b}`;
}

interface SiteSettingsContextValue {
  settings: SiteSettings;
  mode: UiMode;
  isCinematic: boolean;
  canToggleCinematic: boolean;
  loadedFromBackend: boolean;
  setMode: (mode: UiMode) => void;
  toggleMode: () => void;
}

const SiteSettingsContext = createContext<SiteSettingsContextValue | undefined>(undefined);

export function SiteSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [loadedFromBackend, setLoadedFromBackend] = useState(false);
  const [userChoice, setUserChoice] = useState<UiMode | null>(() => readStoredMode());

  // Always fetch storefront settings from Django even when Auth uses Supabase.
  // If Django is unreachable or fails, keep defaults (starts Normal, toggle still works).
  useEffect(() => {
    let active = true;

    const load = async () => {
      const res = await djangoFetch<Partial<SiteSettings>>(
        '/site-settings/',
        { method: 'GET' },
        { auth: false, retryOn401: false }
      );
      if (!active || res.error || !res.data) return;

      const data = res.data;
      setSettings({
        cinematicEnabled:
          typeof data.cinematicEnabled === 'boolean'
            ? data.cinematicEnabled
            : DEFAULT_SITE_SETTINGS.cinematicEnabled,
        cinematicDefault:
          typeof data.cinematicDefault === 'boolean'
            ? data.cinematicDefault
            : DEFAULT_SITE_SETTINGS.cinematicDefault,
        heroHeadline:
          typeof data.heroHeadline === 'string' && data.heroHeadline.trim()
            ? data.heroHeadline.trim()
            : DEFAULT_SITE_SETTINGS.heroHeadline,
        accentColor: sanitizeHexColor(data.accentColor),
        updatedAt: data.updatedAt,
      });
      setLoadedFromBackend(true);
    };

    void load();
    return () => {
      active = false;
    };
  }, []);

  const canToggleCinematic = settings.cinematicEnabled;
  const effectiveDefault: UiMode =
    settings.cinematicEnabled && settings.cinematicDefault ? 'cinematic' : 'normal';
  const mode: UiMode = canToggleCinematic ? (userChoice ?? effectiveDefault) : 'normal';
  const isCinematic = mode === 'cinematic';

  // Apply root attribute and CSS custom properties only in Cinematic Mode
  // so Normal UI remains pixel-identical.
  useEffect(() => {
    const root = document.documentElement;
    if (isCinematic) {
      root.dataset.uiMode = 'cinematic';
      root.style.setProperty('--av-accent', settings.accentColor);
      root.style.setProperty('--av-accent-rgb', hexToRgbTriplet(settings.accentColor));
    } else {
      delete root.dataset.uiMode;
      root.style.removeProperty('--av-accent');
      root.style.removeProperty('--av-accent-rgb');
    }
    return () => {
      delete root.dataset.uiMode;
      root.style.removeProperty('--av-accent');
      root.style.removeProperty('--av-accent-rgb');
    };
  }, [isCinematic, settings.accentColor]);

  const setMode = useCallback((next: UiMode) => {
    setUserChoice(next);
    writeStoredMode(next);
  }, []);

  const toggleMode = useCallback(() => {
    setMode(mode === 'cinematic' ? 'normal' : 'cinematic');
  }, [mode, setMode]);

  const value = useMemo<SiteSettingsContextValue>(
    () => ({
      settings,
      mode,
      isCinematic,
      canToggleCinematic,
      loadedFromBackend,
      setMode,
      toggleMode,
    }),
    [settings, mode, isCinematic, canToggleCinematic, loadedFromBackend, setMode, toggleMode]
  );

  return <SiteSettingsContext.Provider value={value}>{children}</SiteSettingsContext.Provider>;
}

export function useSiteSettings(): SiteSettingsContextValue {
  const ctx = useContext(SiteSettingsContext);
  if (!ctx) {
    throw new Error('useSiteSettings must be used within a SiteSettingsProvider.');
  }
  return ctx;
}
