import { useState, type FormEvent } from 'react';
import { Calendar, CheckCircle2, Clock, MapPin, Phone, User as UserIcon, Mail } from 'lucide-react';
import { useAuth } from '@/auth/AuthContext';
import { useVehicles } from '@/hooks/useVehicles';
import { useToast } from '@/hooks/useToast';
import { createTestDriveBooking } from '@/services/bookingService';
import { SHOWROOM_LOCATIONS, TEST_DRIVE_SLOTS } from '@/data/showroomData';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { getTodayIso, isValidEmail, isValidPhone } from '@/utils/format';

interface TestDriveFormProps {
  defaultVehicleId?: string;
  defaultColor?: string;
  onSuccess?: () => void;
  compact?: boolean;
}

export function TestDriveForm({
  defaultVehicleId = '',
  defaultColor = '',
  onSuccess,
  compact = false,
}: TestDriveFormProps) {
  const { user, profile, isConfigured } = useAuth();
  const { vehicles } = useVehicles();
  const { success, error: showError } = useToast();

  const initialVehicle =
    vehicles.find((v) => v.id === defaultVehicleId) ?? vehicles[0];

  const [vehicleId, setVehicleId] = useState(defaultVehicleId || initialVehicle?.id || '');
  const [fullName, setFullName] = useState(profile?.fullName ?? '');
  const [email, setEmail] = useState(profile?.email ?? user?.email ?? '');
  const [phone, setPhone] = useState(profile?.phone ?? '');
  const [location, setLocation] = useState(SHOWROOM_LOCATIONS[0].name);
  const [preferredDate, setPreferredDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    return d.toISOString().split('T')[0];
  });
  const [preferredTime, setPreferredTime] = useState(TEST_DRIVE_SLOTS[2]);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const selectedVehicle = vehicles.find((v) => v.id === vehicleId);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!user) {
      setError('Please sign in to schedule a test drive.');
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
      setError('Please enter a valid 10–15 digit phone number.');
      return;
    }
    if (!preferredDate) {
      setError('Please select a preferred date.');
      return;
    }

    setSubmitting(true);
    const vehicleName = selectedVehicle
      ? `${selectedVehicle.brand} ${selectedVehicle.model}`
      : 'Showroom Selection';

    const res = await createTestDriveBooking(
      {
        vehicleId: selectedVehicle?.id ?? vehicleId,
        vehicleName,
        fullName,
        email,
        phone,
        showroomLocation: location,
        preferredDate,
        preferredTime,
        selectedColor: defaultColor,
        notes,
      },
      user.id
    );
    setSubmitting(false);

    if (res.error) {
      setError(res.error);
      showError('Booking failed', res.error);
      return;
    }

    setSubmittedRef(res.data?.id?.slice(0, 8).toUpperCase() ?? 'AV-CONF');
    success('Test Drive Requested', `${vehicleName} reserved for ${preferredDate} at ${preferredTime}.`);
    onSuccess?.();
  };

  if (submittedRef) {
    return (
      <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-6 text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-emerald-500/40 bg-emerald-500/15">
          <CheckCircle2 className="h-6 w-6 text-emerald-400" />
        </div>
        <div>
          <h4 className="font-display text-xl font-bold text-white">Test Drive Confirmed</h4>
          <p className="mt-1 text-xs text-zinc-300">
            Reference <span className="font-mono text-emerald-300">#{submittedRef}</span> • Saved to
            your AutoVogue account.
          </p>
        </div>
        <p className="text-xs leading-relaxed text-zinc-400">
          Our concierge at <strong className="text-zinc-200">{location}</strong> will confirm your
          keys for{' '}
          <strong className="text-zinc-200">
            {selectedVehicle ? `${selectedVehicle.brand} ${selectedVehicle.model}` : 'your vehicle'}
          </strong>{' '}
          on {preferredDate} at {preferredTime}.
        </p>
        <Button variant="outline" size="sm" onClick={() => setSubmittedRef(null)}>
          Book Another Drive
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

      <div className={compact ? 'grid gap-3.5 sm:grid-cols-2' : 'grid gap-4 sm:grid-cols-2'}>
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-medium text-zinc-300">Select Vehicle</label>
          <select
            value={vehicleId}
            onChange={(e) => setVehicleId(e.target.value)}
            className="h-11 w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3.5 text-sm text-white focus:border-red-500/70 focus:outline-none cursor-pointer"
          >
            {vehicles.map((v) => (
              <option key={v.id} value={v.id}>
                {v.year} {v.brand} {v.model} — {v.variant}
              </option>
            ))}
          </select>
        </div>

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

        <div>
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-zinc-300">
            <MapPin className="h-3.5 w-3.5 text-red-400" />
            Preferred Gallery
          </label>
          <select
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="h-11 w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3.5 text-sm text-white focus:border-red-500/70 focus:outline-none cursor-pointer"
          >
            {SHOWROOM_LOCATIONS.map((loc) => (
              <option key={loc.id} value={loc.name}>
                {loc.name} ({loc.city})
              </option>
            ))}
            <option value="Doorstep Residence Test Drive">Doorstep Residence Test Drive</option>
          </select>
        </div>

        <Input
          label="Preferred Date"
          type="date"
          min={getTodayIso()}
          value={preferredDate}
          onChange={(e) => setPreferredDate(e.target.value)}
          leftIcon={<Calendar className="h-4 w-4" />}
        />

        <div>
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-zinc-300">
            <Clock className="h-3.5 w-3.5 text-red-400" />
            Time Slot
          </label>
          <select
            value={preferredTime}
            onChange={(e) => setPreferredTime(e.target.value)}
            className="h-11 w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3.5 text-sm text-white focus:border-red-500/70 focus:outline-none cursor-pointer"
          >
            {TEST_DRIVE_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-medium text-zinc-300">
            Special Requests (Optional)
          </label>
          <textarea
            rows={compact ? 2 : 3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Preferred exterior color, trade-in vehicle details, or doorstep route preference..."
            className="w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-red-500/70 focus:outline-none resize-none"
          />
        </div>
      </div>

      {defaultColor ? (
        <p className="text-xs text-zinc-400">
          Selected finish: <span className="font-medium text-white">{defaultColor}</span>
        </p>
      ) : null}

      <Button type="submit" fullWidth size="lg" loading={submitting} disabled={!isConfigured}>
        Confirm Test Drive Request
      </Button>
      {!isConfigured ? (
        <p className="text-center text-[11px] text-amber-300/80">
          Connect Supabase in <code className="font-mono">.env.local</code> to persist bookings.
        </p>
      ) : null}
    </form>
  );
}
