import { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/auth/AuthContext';
import { FullScreenLoader } from '@/components/ui/Spinner';

/**
 * Handles OAuth (Google), email verification, and password recovery redirects
 * returning from Supabase Auth, forwarding any errors cleanly to /login.
 */
export function AuthCallbackPage() {
  const navigate = useNavigate();
  const { user, loading, isPasswordRecovery } = useAuth();

  const urlError = useMemo(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    return (
      searchParams.get('error_description') ||
      hashParams.get('error_description') ||
      searchParams.get('error') ||
      hashParams.get('error') ||
      null
    );
  }, []);

  useEffect(() => {
    if (urlError) {
      navigate('/login', {
        replace: true,
        state: { authError: urlError.replace(/\+/g, ' ') },
      });
      return;
    }

    if (loading) return;

    if (isPasswordRecovery) {
      navigate('/reset-password', { replace: true });
      return;
    }

    if (user) {
      navigate('/home', { replace: true });
      return;
    }

    // Wait briefly in case Supabase URL token processing finishes asynchronously
    const timer = window.setTimeout(() => {
      navigate('/login', { replace: true });
    }, 1500);

    return () => window.clearTimeout(timer);
  }, [urlError, loading, user, isPasswordRecovery, navigate]);

  return <FullScreenLoader label="Completing secure authentication..." />;
}
