/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Select backend provider: "supabase" (default) or "django" */
  readonly VITE_API_PROVIDER?: string;
  /** Django REST API base URL (e.g. http://127.0.0.1:8000/api/v1) */
  readonly VITE_DJANGO_API_URL?: string;
  /** Supabase project URL */
  readonly VITE_SUPABASE_URL?: string;
  /** Modern Supabase publishable key (sb_publishable_...) — recommended */
  readonly VITE_SUPABASE_PUBLISHABLE_KEY?: string;
  /** Legacy Supabase anon key (JWT) — supported for compatibility */
  readonly VITE_SUPABASE_ANON_KEY?: string;
  readonly VITE_ENABLE_GOOGLE_AUTH?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
