import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, Eye, EyeOff, Lock } from 'lucide-react';
import { useAuth } from '@/auth/AuthContext';
import { isDjangoProvider } from '@/config/api';
import { updateUserPassword } from '@/services/authService';
import { djangoConfirmPasswordReset } from '@/services/djangoAuthService';
import { AuthLayout } from '@/layouts/AuthLayout';
import { PasswordStrength } from '@/components/auth/PasswordStrength';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { FullScreenLoader } from '@/components/ui/Spinner';
import { useToast } from '@/hooks/useToast';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export function ResetPasswordPage() {
  useDocumentTitle('Set New Password — AutoVogue');
  const navigate = useNavigate();
  const { user, loading, isPasswordRecovery, clearPasswordRecovery, isConfigured } = useAuth();
  const { success } = useToast();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const resetParams = useMemo(() => {
    const sp = new URLSearchParams(window.location.search);
    const hash = window.location.hash;
    return {
      uid: sp.get('uid') ?? '',
      token: sp.get('token') ?? '',
      hasRecoveryParams:
        Boolean(sp.get('uid') && sp.get('token')) ||
        hash.includes('type=recovery') ||
        hash.includes('access_token=') ||
        sp.has('code'),
    };
  }, []);

  if (loading) {
    return <FullScreenLoader label="Verifying recovery session..." />;
  }

  // Require an authenticated recovery/user session (or Django uid+token) before exposing the password update form
  if (!done && !user && !isPasswordRecovery && !resetParams.hasRecoveryParams) {
    return (
      <AuthLayout
        title="Recovery link invalid or expired"
        subtitle="Password changes require a valid recovery link from your registered email."
      >
        <div className="space-y-5 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-red-500/35 bg-red-950/35">
            <AlertCircle className="h-7 w-7 text-red-400" />
          </div>
          <p className="text-xs leading-relaxed text-zinc-400">
            Request a fresh password recovery email to securely update your AutoVogue password.
          </p>
          <div className="space-y-2.5">
            <Link to="/forgot-password" className="block">
              <Button fullWidth size="lg">
                Request New Reset Link
              </Button>
            </Link>
            <Link to="/login" className="block">
              <Button fullWidth variant="outline">
                <ArrowLeft className="h-4 w-4" />
                Back to Sign In
              </Button>
            </Link>
          </div>
        </div>
      </AuthLayout>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError('New password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    const result =
      isDjangoProvider && resetParams.uid && resetParams.token
        ? await djangoConfirmPasswordReset(resetParams.uid, resetParams.token, password)
        : await updateUserPassword(password);
    setSubmitting(false);

    if (result.error) {
      setError(result.error);
      return;
    }
    clearPasswordRecovery();
    setDone(true);
    success('Password updated', 'You can now continue inside AutoVogue.');
    window.setTimeout(() => navigate('/home', { replace: true }), 1400);
  };

  return (
    <AuthLayout
      title="Set a new password"
      subtitle="Choose a strong, unique password to protect your AutoVogue account."
    >
      {done ? (
        <div className="space-y-4 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/15">
            <CheckCircle2 className="h-7 w-7 text-emerald-400" />
          </div>
          <p className="text-sm font-medium text-white">Password updated successfully.</p>
          <p className="text-xs text-zinc-400">Redirecting you to the showroom...</p>
          <Link to="/home" className="block">
            <Button fullWidth>Go to Showroom</Button>
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {error ? (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-red-500/35 bg-red-950/35 px-3.5 py-3 text-xs text-red-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
              <span>{error}</span>
            </div>
          ) : null}

          <div>
            <Input
              label="New Password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Minimum 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              leftIcon={<Lock className="h-4 w-4" />}
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              }
            />
            <PasswordStrength password={password} />
          </div>

          <Input
            label="Confirm New Password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Re-enter new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            leftIcon={<Lock className="h-4 w-4" />}
          />

          <Button type="submit" fullWidth size="lg" loading={submitting} disabled={!isConfigured}>
            Update Password
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
