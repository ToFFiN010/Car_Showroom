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
import { isSupabaseConfigured, supabase } from '@/config/supabase';
import {
  signInWithEmail,
  signInWithGoogle,
  signOutUser,
  signUpWithEmail,
  verifyAuthenticatedUser,
} from '@/services/authService';
import { getUserProfile } from '@/services/profileService';
import type { UserProfile } from '@/types';

interface AuthContextValue {
  user: User | null;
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
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState<boolean>(false);

  const loadProfile = useCallback(async (authUser: User | null) => {
    if (!authUser) {
      setProfile(null);
      return;
    }
    try {
      const data = await getUserProfile(authUser);
      setProfile(data);
    } catch {
      setProfile(null);
    }
  }, []);

  // Initialize session and register synchronous onAuthStateChange listener
  // (Per Supabase guidelines: never await Supabase queries inside onAuthStateChange to avoid deadlocks.)
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }

    let isMounted = true;

    const hydrate = async () => {
      try {
        const { data } = await supabase!.auth.getSession();
        if (!isMounted) return;

        const initialSession = data.session;
        if (!initialSession) {
          setSession(null);
          setUser(null);
          return;
        }

        // Verify the cached session server-side to catch revoked/deleted accounts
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

    void hydrate();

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

  // Load user profile outside the auth listener callback to avoid lock contention
  useEffect(() => {
    if (!user) {
      setProfile(null);
      return;
    }
    void loadProfile(user);
  }, [user, loadProfile]);

  const login = useCallback(async (email: string, password: string, rememberMe: boolean) => {
    const result = await signInWithEmail(email, password, rememberMe);
    if (!result.error && result.session) {
      setSession(result.session);
      setUser(result.user);
    }
    return { error: result.error };
  }, []);

  const signup = useCallback(
    async (params: { fullName: string; email: string; phone?: string; password: string }) => {
      const result = await signUpWithEmail(params);
      return {
        needsEmailConfirmation: result.needsEmailConfirmation,
        error: result.error,
      };
    },
    []
  );

  const loginWithGoogle = useCallback(async () => {
    return signInWithGoogle();
  }, []);

  const performLogout = useCallback(async (scope: 'local' | 'global') => {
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
    if (user) {
      await loadProfile(user);
    }
  }, [user, loadProfile]);

  const clearPasswordRecovery = useCallback(() => {
    setIsPasswordRecovery(false);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      session,
      profile,
      loading,
      isConfigured: isSupabaseConfigured,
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
