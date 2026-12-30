import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { getAccessToken, isDjangoProvider } from '@/config/api';
import { isSupabaseConfigured, supabase } from '@/config/supabase';
import {
  signInWithEmail,
  signInWithGoogle,
  signOutUser,
  signUpWithEmail,
  verifyAuthenticatedUser,
} from '@/services/authService';
import {
  djangoGetMe,
  djangoLogin,
  djangoLogout,
  djangoRegister,
} from '@/services/djangoAuthService';
import { getUserProfile } from '@/services/profileService';
import type { UserProfile } from '@/types';

/** Provider-agnostic authenticated user representation compatible with Supabase User fields. */
export interface AuthUser {
  id: string;
  email?: string;
  created_at?: string;
  user_metadata?: Record<string, unknown>;
}

function profileToAuthUser(profile: UserProfile): AuthUser {
  return {
    id: profile.id,
    email: profile.email,
    created_at: profile.createdAt,
    user_metadata: {
      full_name: profile.fullName,
      phone: profile.phone,
      avatar_url: profile.avatarUrl,
    },
  };
}

interface AuthContextValue {
  user: AuthUser | null;
  session: Session | null;
  profile: UserProfile | null;
  loading: boolean;
  isConfigured: boolean;
  isPasswordRecovery: boolean;
  clearPasswordRecovery: () => void;
  login: (
    email: string,
    password: string,
    rememberMe: boolean
  ) => Promise<{ error: string | null }>;
  signup: (params: {
    fullName: string;
    email: string;
    phone?: string;
    password: string;
  }) => Promise<{ needsEmailConfirmation: boolean; error: string | null }>;
  loginWithGoogle: () => Promise<{ error: string | null; message?: string }>;
  logout: () => Promise<{ error: string | null }>;
  logoutAllDevices: () => Promise<{ error: string | null }>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState<boolean>(false);

  const loadSupabaseProfile = useCallback(async (authUser: AuthUser | null) => {
    if (!authUser || isDjangoProvider) return;
    try {
      const data = await getUserProfile(authUser as User);
      setProfile(data);
    } catch {
      setProfile(null);
    }
  }, []);

  // Hydrate initial auth session for whichever provider is active (Django JWT or Supabase)
  useEffect(() => {
    let isMounted = true;

    if (isDjangoProvider) {
      const hydrateDjango = async () => {
        try {
          if (!getAccessToken()) return;
          const res = await djangoGetMe();
          if (!isMounted) return;
          if (res.user) {
            setProfile(res.user);
            setUser(profileToAuthUser(res.user));
          } else {
            setProfile(null);
            setUser(null);
          }
        } finally {
          if (isMounted) setLoading(false);
        }
      };
      void hydrateDjango();
      return () => {
        isMounted = false;
      };
    }

    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }

    const hydrateSupabase = async () => {
      try {
        const { data } = await supabase!.auth.getSession();
        if (!isMounted) return;

        const initialSession = data.session;
        if (!initialSession) {
          setSession(null);
          setUser(null);
          return;
        }

        const verified = await verifyAuthenticatedUser();
        if (!isMounted) return;

        if (verified.invalid) {
          await supabase!.auth.signOut({ scope: 'local' });
          setSession(null);
          setUser(null);
          return;
        }

        setSession(initialSession);
        setUser(verified.user ?? initialSession.user);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    void hydrateSupabase();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!isMounted) return;
      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecovery(true);
      }
      if (event === 'SIGNED_OUT') {
        setIsPasswordRecovery(false);
        setSession(null);
        setUser(null);
        setProfile(null);
        setLoading(false);
        return;
      }
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      setLoading(false);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Load Supabase profile outside onAuthStateChange callback to prevent lock contention
  useEffect(() => {
    if (isDjangoProvider) return;
    if (!user) {
      setProfile(null);
      return;
    }
    void loadSupabaseProfile(user);
  }, [user, loadSupabaseProfile]);

  const login = useCallback(async (email: string, password: string, rememberMe: boolean) => {
    if (isDjangoProvider) {
      const res = await djangoLogin(email, password, rememberMe);
      if (!res.error && res.user) {
        setProfile(res.user);
        setUser(profileToAuthUser(res.user));
      }
      return { error: res.error };
    }

    const result = await signInWithEmail(email, password, rememberMe);
    if (!result.error && result.session) {
      setSession(result.session);
      setUser(result.user);
    }
    return { error: result.error };
  }, []);

  const signup = useCallback(
    async (params: { fullName: string; email: string; phone?: string; password: string }) => {
      if (isDjangoProvider) {
        const res = await djangoRegister(params);
        if (!res.error && res.user) {
          setProfile(res.user);
          setUser(profileToAuthUser(res.user));
        }
        return { needsEmailConfirmation: false, error: res.error };
      }

      const result = await signUpWithEmail(params);
      return {
        needsEmailConfirmation: result.needsEmailConfirmation,
        error: result.error,
      };
    },
    []
  );

  const loginWithGoogle = useCallback(async () => {
    if (isDjangoProvider) {
      return { error: 'Google sign-in is only enabled in Supabase mode. Use email & password with Django JWT.' };
    }
    return signInWithGoogle();
  }, []);

  const performLogout = useCallback(async (scope: 'local' | 'global') => {
    if (isDjangoProvider) {
      const res = await djangoLogout();
      setSession(null);
      setUser(null);
      setProfile(null);
      setIsPasswordRecovery(false);
      return res;
    }

    const result = await signOutUser(scope);
    if (!result.error || scope === 'local') {
      setSession(null);
      setUser(null);
      setProfile(null);
      setIsPasswordRecovery(false);
    }
    return { error: result.error };
  }, []);

  const logout = useCallback(() => performLogout('local'), [performLogout]);
  const logoutAllDevices = useCallback(() => performLogout('global'), [performLogout]);

  const refreshProfile = useCallback(async () => {
    if (!user) return;
    if (isDjangoProvider) {
      const res = await djangoGetMe();
      if (res.user) {
        setProfile(res.user);
        setUser(profileToAuthUser(res.user));
      }
      return;
    }
    await loadSupabaseProfile(user);
  }, [user, loadSupabaseProfile]);

  const clearPasswordRecovery = useCallback(() => {
    setIsPasswordRecovery(false);
  }, []);

  const isConfigured = isDjangoProvider ? true : isSupabaseConfigured;

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      session,
      profile,
      loading,
      isConfigured,
      isPasswordRecovery,
      clearPasswordRecovery,
      login,
      signup,
      loginWithGoogle,
      logout,
      logoutAllDevices,
      refreshProfile,
    }),
    [
      user,
      session,
      profile,
      loading,
      isConfigured,
      isPasswordRecovery,
      clearPasswordRecovery,
      login,
      signup,
      loginWithGoogle,
      logout,
      logoutAllDevices,
      refreshProfile,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }
  return context;
}
