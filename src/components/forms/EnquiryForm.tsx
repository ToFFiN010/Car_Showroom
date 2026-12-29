import { useState, type FormEvent } from 'react';
import { CheckCircle2, Mail, MapPin, Phone, Send, User as UserIcon } from 'lucide-react';
import { useAuth } from '@/auth/AuthContext';
import { useToast } from '@/hooks/useToast';
import { createEnquiry } from '@/services/enquiryService';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { isValidEmail, isValidPhone } from '@/utils/format';
import type { EnquiryRecord } from '@/types';

interface EnquiryFormProps {
  vehicleId?: string;
  vehicleName?: string;
  enquiryType?: EnquiryRecord['enquiryType'];
  defaultOfferCode?: string;
  defaultMessage?: string;
  onSuccess?: () => void;
}

export function EnquiryForm({
  vehicleId,
  vehicleName,
  enquiryType = 'Vehicle',
  defaultOfferCode = '',
  defaultMessage = '',
  onSuccess,
}: EnquiryFormProps) {
  const { user, profile, isConfigured } = useAuth();
  const { success, error: showError } = useToast();

  const [fullName, setFullName] = useState(profile?.fullName ?? '');
  const [email, setEmail] = useState(profile?.email ?? user?.email ?? '');
  const [phone, setPhone] = useState(profile?.phone ?? '');
  const [city, setCity] = useState(profile?.city ?? 'Mumbai');
  const [offerCode, setOfferCode] = useState(defaultOfferCode);
  const [message, setMessage] = useState(
    defaultMessage ||
      (vehicleName
        ? `I would like an on-road quote, finance breakdown, and delivery timeline for the ${vehicleName}.`
        : '')
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!user) {
      setError('Please sign in to submit an enquiry.');
      return;
    }
    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!isValidPhone(phone)) {
      setError('Please enter a valid phone number.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please enter at least 10 characters describing your enquiry.');
      return;
    }

    setSubmitting(true);
    const res = await createEnquiry(
      {
        vehicleId,
        vehicleName,
        enquiryType,
        fullName,
        email,
        phone,
        city,
        message,
        offerCode,
      },
      user.id
    );
    setSubmitting(false);

    if (res.error) {
      setError(res.error);
      showError('Submission failed', res.error);
      return;
    }

    setSubmittedRef(res.data?.id?.slice(0, 8).toUpperCase() ?? 'AV-ENQ');
    success('Enquiry Received', 'A dedicated showroom advisor will reach out shortly.');
    onSuccess?.();
  };

  if (submittedRef) {
    return (
      <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-6 text-center space-y-3">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-emerald-500/40 bg-emerald-500/15">
          <CheckCircle2 className="h-6 w-6 text-emerald-400" />
        </div>
        <h4 className="font-display text-xl font-bold text-white">Enquiry Submitted</h4>
        <p className="text-xs text-zinc-300">
          Reference <span className="font-mono text-emerald-300">#{submittedRef}</span> • Track status
          anytime under <strong className="text-white">My Account</strong>.
        </p>
        <Button variant="outline" size="sm" onClick={() => setSubmittedRef(null)}>
          Send Another Enquiry
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-red-500/35 bg-red-950/35 px-4 py-3 text-xs text-red-200"
        >
          {error}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Full Name"
          placeholder="Your full name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          leftIcon={<UserIcon className="h-4 w-4" />}
        />
        <Input
          label="Phone Number"
          type="tel"
          placeholder="+91 98200 12345"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          leftIcon={<Phone className="h-4 w-4" />}
        />
        <Input
          label="Email Address"
          type="email"
          placeholder="you@domain.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          leftIcon={<Mail className="h-4 w-4" />}
        />
        <Input
          label="City"
          placeholder="Mumbai, Delhi, Bengaluru..."
          value={city}
          onChange={(e) => setCity(e.target.value)}
          leftIcon={<MapPin className="h-4 w-4" />}
        />
      </div>

      {enquiryType === 'Offer' || defaultOfferCode ? (
        <Input
          label="Offer Code"
          value={offerCode}
          onChange={(e) => setOfferCode(e.target.value.toUpperCase())}
          placeholder="e.g. AV-EV2027"
          className="font-mono uppercase"
        />
      ) : null}

      <div>
        <label className="mb-1.5 block text-xs font-medium text-zinc-300">Message</label>
        <textarea
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Ask about availability, custom finishes, trade-in valuation, or finance quotes..."
          className="w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-red-500/70 focus:outline-none resize-none"
        />
      </div>

      <Button type="submit" fullWidth size="lg" loading={submitting} disabled={!isConfigured}>
        <Send className="h-4 w-4" />
        Submit Enquiry
      </Button>
      {!isConfigured ? (
        <p className="text-center text-[11px] text-amber-300/80">
          Connect Supabase in <code className="font-mono">.env.local</code> to persist enquiries.
        </p>
      ) : null}
    </form>
  );
}
