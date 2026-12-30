import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, Mail } from 'lucide-react';
import { useAuth } from '@/auth/AuthContext';
import { isDjangoProvider } from '@/config/api';
import { requestPasswordReset } from '@/services/authService';
import { djangoRequestPasswordReset } from '@/services/djangoAuthService';
import { AuthLayout } from '@/layouts/AuthLayout';
import { AuthConfigBanner } from '@/components/auth/AuthConfigBanner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { isValidEmail } from '@/utils/format';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export function ForgotPasswordPage() {
  useDocumentTitle('Reset Password — AutoVogue');
  const { isConfigured } = useAuth();

  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentMessage, setSentMessage] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address associated with your account.');
      return;
    }

    setSubmitting(true);
    const result = isDjangoProvider
      ? await djangoRequestPasswordReset(email)
      : await requestPasswordReset(email);
    setSubmitting(false);

    if (result.error) {
      setError(result.error);
      return;
    }
    setSentMessage(result.message ?? 'Reset instructions sent. Please check your inbox.');
  };

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter your registered email and we will send a secure password recovery link."
    >
      <AuthConfigBanner />

      {sentMessage ? (
        <div className="space-y-5 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/15">
            <CheckCircle2 className="h-7 w-7 text-emerald-400" />
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium text-white">Recovery link sent</p>
            <p className="text-xs leading-relaxed text-zinc-400">{sentMessage}</p>
          </div>
          <Link to="/login" className="block">
            <Button fullWidth variant="outline">
              <ArrowLeft className="h-4 w-4" />
              Back to Sign In
            </Button>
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

          <Input
            label="Email Address"
            type="email"
            autoComplete="email"
            placeholder="you@domain.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            leftIcon={<Mail className="h-4 w-4" />}
          />

          <Button type="submit" fullWidth size="lg" loading={submitting} disabled={!isConfigured}>
            Send Reset Link
          </Button>

          <div className="pt-2 text-center">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 transition hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Sign In
            </Link>
          </div>
        </form>
      )}
    </AuthLayout>
  );
}
