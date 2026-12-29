import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  User as UserIcon,
} from 'lucide-react';
import { useAuth } from '@/auth/AuthContext';
import { AuthLayout } from '@/layouts/AuthLayout';
import { AuthConfigBanner } from '@/components/auth/AuthConfigBanner';
import { PasswordStrength } from '@/components/auth/PasswordStrength';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { isValidEmail, isValidPhone } from '@/utils/format';
import { useToast } from '@/hooks/useToast';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export function SignupPage() {
  useDocumentTitle('Create Account — AutoVogue');
  const navigate = useNavigate();
  const { signup, isConfigured } = useAuth();
  const { success, error: showErrorToast } = useToast();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmationSent, setConfirmationSent] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string | undefined>>({});

  const validate = () => {
    const errors: Record<string, string | undefined> = {};
    if (fullName.trim().length < 2) errors.fullName = 'Please enter your full name.';
    if (!isValidEmail(email)) errors.email = 'Please enter a valid email address.';
    if (phone.trim() && !isValidPhone(phone)) errors.phone = 'Enter a valid 10–15 digit phone number.';
    if (password.length < 8) errors.password = 'Password must be at least 8 characters long.';
    if (confirmPassword !== password) errors.confirmPassword = 'Passwords do not match.';
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!validate()) return;

    setSubmitting(true);
    const result = await signup({ fullName, email, phone, password });
    setSubmitting(false);

    if (result.error) {
      setFormError(result.error);
      showErrorToast('Registration failed', result.error);
      return;
    }

    if (result.needsEmailConfirmation) {
      setConfirmationSent(true);
      success('Verification email sent', 'Check your inbox to activate your AutoVogue account.');
      return;
    }

    success('Account created', 'Welcome to the AutoVogue showroom.');
    navigate('/home', { replace: true });
  };

  if (confirmationSent) {
    return (
      <AuthLayout
        title="Verify your email"
        subtitle="We've sent an activation link to complete your registration."
      >
        <div className="space-y-5 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/15">
            <CheckCircle2 className="h-7 w-7 text-emerald-400" />
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium text-white">{email}</p>
            <p className="text-xs leading-relaxed text-zinc-400">
              Click the confirmation link in your inbox (check Spam/Promotions too), then sign in to
              explore AutoVogue.
            </p>
          </div>
          <Link to="/login" className="block">
            <Button fullWidth size="lg">
              Return to Sign In
            </Button>
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join AutoVogue for private test drives, saved builds, and bespoke finance quotes."
    >
      <AuthConfigBanner />

      {formError ? (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-500/35 bg-red-950/35 px-3.5 py-3 text-xs text-red-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
          <span>{formError}</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
        <Input
          label="Full Name"
          type="text"
          autoComplete="name"
          placeholder="Arjun Mehta"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          error={fieldErrors.fullName}
          leftIcon={<UserIcon className="h-4 w-4" />}
        />

        <Input
          label="Email Address"
          type="email"
          autoComplete="email"
          placeholder="arjun@domain.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={fieldErrors.email}
          leftIcon={<Mail className="h-4 w-4" />}
        />

        <Input
          label="Phone Number (Optional)"
          type="tel"
          autoComplete="tel"
          placeholder="+91 98200 12345"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          error={fieldErrors.phone}
          leftIcon={<Phone className="h-4 w-4" />}
        />

        <div>
          <Input
            label="Password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Minimum 8 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={fieldErrors.password}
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
          label="Confirm Password"
          type={showConfirm ? 'text' : 'password'}
          autoComplete="new-password"
          placeholder="Re-enter your password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          error={fieldErrors.confirmPassword}
          leftIcon={<Lock className="h-4 w-4" />}
          rightElement={
            <button
              type="button"
              onClick={() => setShowConfirm((p) => !p)}
              aria-label={showConfirm ? 'Hide password' : 'Show password'}
              className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          }
        />

        <Button
          type="submit"
          fullWidth
          size="lg"
          loading={submitting}
          disabled={!isConfigured}
          className="mt-2"
        >
          Create AutoVogue Account
        </Button>
      </form>

      <p className="mt-6 text-center text-xs text-zinc-400">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-white transition hover:text-red-400">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
