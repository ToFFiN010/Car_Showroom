import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useAuth } from '@/auth/AuthContext';
import { AuthLayout } from '@/layouts/AuthLayout';
import { AuthConfigBanner } from '@/components/auth/AuthConfigBanner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { isDjangoProvider } from '@/config/api';
import { getRememberMePreference, isGoogleAuthEnabled } from '@/config/supabase';
import { safeInternalRedirect } from '@/services/authService';
import { isValidEmail } from '@/utils/format';
import { useToast } from '@/hooks/useToast';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.22 1.18-3.24 0-6-2.19-6.98-5.13H1.01v3.14A11.995 11.995 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.02 14.04a7.17 7.17 0 0 1 0-4.58V6.32H1.01a12 12 0 0 0 0 10.86l4.01-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.25 2.69 1.01 6.32l4.01 3.14C6 6.94 8.76 4.75 12 4.75Z"
      />
    </svg>
  );
}

export function LoginPage() {
  useDocumentTitle('Sign In — AutoVogue');
  const navigate = useNavigate();
  const location = useLocation();
  const { login, loginWithGoogle, isConfigured } = useAuth();
  const { success, error: showErrorToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(() => getRememberMePreference());
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const locationState = location.state as { from?: string; authError?: string } | null;
  const fromPath = safeInternalRedirect(locationState?.from, '/home');
  const [formError, setFormError] = useState<string | null>(locationState?.authError ?? null);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});

  const validate = () => {
    const errors: { email?: string; password?: string } = {};
    if (!email.trim()) {
      errors.email = 'Please enter your email address.';
    } else if (!isValidEmail(email)) {
      errors.email = 'Please enter a valid email address.';
    }
    if (!password) {
      errors.password = 'Please enter your password.';
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!validate()) return;

    setSubmitting(true);
    const result = await login(email, password, rememberMe);
    setSubmitting(false);

    if (result.error) {
      setFormError(result.error);
      showErrorToast('Sign in failed', result.error);
      return;
    }

    success('Welcome back to AutoVogue', 'Your private showroom session is now active.');
    navigate(fromPath, { replace: true });
  };

  const handleGoogleLogin = async () => {
    setFormError(null);
    setGoogleLoading(true);
    const result = await loginWithGoogle();
    if (result.error) {
      setGoogleLoading(false);
      setFormError(result.error);
      showErrorToast('Google sign-in unavailable', result.error);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in with your AutoVogue credentials to access the showroom."
    >
      <AuthConfigBanner />

      {formError ? (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-500/35 bg-red-950/35 px-3.5 py-3 text-xs leading-relaxed text-red-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
          <span>{formError}</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          label="Email Address"
          type="email"
          autoComplete="email"
          placeholder="you@domain.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }));
          }}
          error={fieldErrors.email}
          leftIcon={<Mail className="h-4 w-4" />}
        />

        <Input
          label="Password"
          type={showPassword ? 'text' : 'password'}
          autoComplete="current-password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: undefined }));
          }}
          error={fieldErrors.password}
          leftIcon={<Lock className="h-4 w-4" />}
          rightElement={
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-white/10 hover:text-white cursor-pointer"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          }
        />

        <div className="flex items-center justify-between pt-0.5">
          <label className="flex cursor-pointer items-center gap-2 text-xs text-zinc-300 select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 rounded border-white/20 bg-zinc-900 accent-red-600 cursor-pointer"
            />
            Remember me
          </label>
          <Link
            to="/forgot-password"
            className="text-xs font-medium text-red-400 transition hover:text-red-300"
          >
            Forgot password?
          </Link>
        </div>

        <Button
          type="submit"
          fullWidth
          size="lg"
          loading={submitting}
          disabled={!isConfigured}
          className="mt-2"
        >
          Sign In to Showroom
          {!submitting ? <ArrowRight className="h-4 w-4" /> : null}
        </Button>
      </form>

      {!isDjangoProvider && isGoogleAuthEnabled ? (
        <>
          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-white/10" />
            <span className="text-[11px] font-medium tracking-wider text-zinc-500 uppercase">
              Or continue with
            </span>
            <span className="h-px flex-1 bg-white/10" />
          </div>

          <Button
            variant="outline"
            fullWidth
            loading={googleLoading}
            disabled={!isConfigured}
            onClick={handleGoogleLogin}
          >
            {!googleLoading ? <GoogleMark /> : null}
            Continue with Google
          </Button>
        </>
      ) : null}

      <p className="mt-6 text-center text-xs text-zinc-400">
        New to AutoVogue?{' '}
        <Link to="/signup" className="font-semibold text-white transition hover:text-red-400">
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
}
