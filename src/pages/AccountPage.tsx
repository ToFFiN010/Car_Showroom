import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CalendarCheck,
  Heart,
  LogOut,
  MessageSquare,
  Save,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { useAuth } from '@/auth/AuthContext';
import { useVehicles } from '@/hooks/useVehicles';
import { useFavorites } from '@/hooks/useFavorites';
import { useToast } from '@/hooks/useToast';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { cancelTestDrive, getUserTestDrives } from '@/services/bookingService';
import { getUserEnquiries } from '@/services/enquiryService';
import { updateUserProfile } from '@/services/profileService';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { VehicleCard } from '@/components/vehicles/VehicleCard';
import { VEHICLE_BRANDS } from '@/data/demoVehicles';
import type { EnquiryRecord, TestDriveBooking } from '@/types';
import { cn } from '@/utils/cn';
import { formatReadableDate } from '@/utils/format';

type TabKey = 'profile' | 'saved' | 'drives' | 'enquiries';

export function AccountPage() {
  useDocumentTitle('My Account — AutoVogue');
  const navigate = useNavigate();
  const { user, profile, logout, logoutAllDevices, refreshProfile, isConfigured } = useAuth();
  const { vehicles } = useVehicles();
  const { favoriteIds, isFavorite, toggleFavorite } = useFavorites();
  const { success, error: showError } = useToast();

  const [tab, setTab] = useState<TabKey>('profile');
  const [fullName, setFullName] = useState(profile?.fullName ?? '');
  const [phone, setPhone] = useState(profile?.phone ?? '');
  const [city, setCity] = useState(profile?.city ?? 'Mumbai');
  const [preferredBrand, setPreferredBrand] = useState(profile?.preferredBrand ?? 'Porsche');
  const [saving, setSaving] = useState(false);

  const [drives, setDrives] = useState<TestDriveBooking[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [loadingActivity, setLoadingActivity] = useState(false);

  useEffect(() => {
    if (profile) {
      setFullName(profile.fullName);
      setPhone(profile.phone);
      setCity(profile.city);
      setPreferredBrand(profile.preferredBrand);
    }
  }, [profile]);

  useEffect(() => {
    if (!user || !isConfigured) return;
    let active = true;
    setLoadingActivity(true);
    Promise.all([getUserTestDrives(user.id), getUserEnquiries(user.id)])
      .then(([d, e]) => {
        if (!active) return;
        setDrives(d);
        setEnquiries(e);
      })
      .finally(() => {
        if (active) setLoadingActivity(false);
      });
    return () => {
      active = false;
    };
  }, [user, isConfigured]);

  const savedVehicles = vehicles.filter((v) => favoriteIds.includes(v.id));

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    const res = await updateUserProfile(user.id, { fullName, phone, city, preferredBrand });
    setSaving(false);
    if (res.error) {
      showError('Update failed', res.error);
      return;
    }
    await refreshProfile();
    success('Profile updated', 'Your AutoVogue client preferences are saved.');
  };

  const handleCancelDrive = async (id?: string) => {
    if (!id || !user) return;
    const res = await cancelTestDrive(id, user.id);
    if (res.error) {
      showError('Could not cancel', res.error);
      return;
    }
    setDrives((prev) => prev.map((d) => (d.id === id ? { ...d, status: 'Cancelled' } : d)));
    success('Booking cancelled', 'Your test drive reservation has been updated.');
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const handleLogoutAll = async () => {
    const res = await logoutAllDevices();
    if (res.error) {
      showError('Sign out failed', res.error);
      return;
    }
    success('Signed out everywhere', 'All active AutoVogue sessions have been revoked.');
    navigate('/login', { replace: true });
  };

  const tabs: Array<{ key: TabKey; label: string; icon: typeof UserIcon; count?: number }> = [
    { key: 'profile', label: 'Profile', icon: UserIcon },
    { key: 'saved', label: 'Saved Garage', icon: Heart, count: savedVehicles.length },
    { key: 'drives', label: 'Test Drives', icon: CalendarCheck, count: drives.length },
    { key: 'enquiries', label: 'Enquiries', icon: MessageSquare, count: enquiries.length },
  ];

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      {/* Header */}
      <div className="mb-10 flex flex-col justify-between gap-5 border-b border-white/[0.07] pb-8 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-red-500/40 bg-red-600/15 font-display text-2xl font-bold text-white">
            {(profile?.fullName || user?.email || 'A').charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.2em] text-red-400 uppercase">
              <ShieldCheck className="h-3.5 w-3.5" />
              Verified Client Portal
            </p>
            <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
              {profile?.fullName || 'AutoVogue Member'}
            </h1>
            <p className="text-xs text-zinc-400">{user?.email}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleLogoutAll}>
            Sign Out All Devices
          </Button>
          <Button variant="danger" size="sm" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-8 flex flex-wrap gap-2">
        {tabs.map((item) => {
          const Icon = item.icon;
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={cn(
                'inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold transition cursor-pointer',
                active
                  ? 'border-red-500 bg-red-600 text-white'
                  : 'border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/25 hover:text-white'
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
              {typeof item.count === 'number' ? (
                <span
                  className={cn(
                    'rounded-full px-1.5 py-0.5 font-mono text-[10px]',
                    active ? 'bg-black/25 text-white' : 'bg-white/10 text-zinc-300'
                  )}
                >
                  {item.count}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {tab === 'profile' ? (
        <div className="glass-panel max-w-2xl rounded-2xl p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold text-white">Client Details</h2>
          <p className="mt-1 mb-6 text-xs text-zinc-400">
            Update your preferences to pre-fill test drive bookings and showroom enquiries.
          </p>
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <Input
              label="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
            <Input label="Email Address" value={user?.email ?? ''} disabled />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Phone Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98200 12345"
              />
              <Input
                label="City"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Mumbai"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                Preferred Marquee
              </label>
              <select
                value={preferredBrand}
                onChange={(e) => setPreferredBrand(e.target.value)}
                className="h-11 w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3.5 text-sm text-white focus:border-red-500/70 focus:outline-none cursor-pointer"
              >
                <option value="">No preference</option>
                {VEHICLE_BRANDS.filter((b) => b !== 'All').map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
            <Button type="submit" loading={saving} disabled={!isConfigured}>
              <Save className="h-4 w-4" />
              Save Preferences
            </Button>
          </form>
        </div>
      ) : null}

      {tab === 'saved' ? (
        savedVehicles.length === 0 ? (
          <div className="glass-panel rounded-2xl py-16 text-center px-6">
            <Heart className="mx-auto mb-3 h-8 w-8 text-zinc-600" />
            <p className="font-display text-xl font-bold text-white">Your garage is empty</p>
            <p className="mt-2 text-sm text-zinc-400">
              Tap the heart icon on any vehicle to keep a curated shortlist here.
            </p>
            <Link to="/cars" className="mt-5 inline-block">
              <Button variant="outline">Explore Cars</Button>
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {savedVehicles.map((v, idx) => (
              <VehicleCard
                key={v.id}
                vehicle={v}
                index={idx}
                isFavorite={isFavorite(v.id)}
                onToggleFavorite={toggleFavorite}
              />
            ))}
          </div>
        )
      ) : null}

      {tab === 'drives' ? (
        loadingActivity ? (
          <p className="text-sm text-zinc-400">Loading your test drive reservations...</p>
        ) : drives.length === 0 ? (
          <div className="glass-panel rounded-2xl py-16 text-center px-6">
            <CalendarCheck className="mx-auto mb-3 h-8 w-8 text-zinc-600" />
            <p className="font-display text-xl font-bold text-white">No test drives booked yet</p>
            <p className="mt-2 text-sm text-zinc-400">
              Schedule a private gallery or doorstep test drive whenever you are ready.
            </p>
            <Link to="/test-drive" className="mt-5 inline-block">
              <Button>Book a Test Drive</Button>
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {drives.map((d) => (
              <div key={d.id} className="studio-card rounded-2xl p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-lg font-bold text-white">{d.vehicleName}</p>
                    <p className="text-xs text-zinc-400">{d.showroomLocation}</p>
                  </div>
                  <Badge
                    variant={
                      d.status === 'Confirmed'
                        ? 'emerald'
                        : d.status === 'Cancelled'
                        ? 'crimson'
                        : 'amber'
                    }
                  >
                    {d.status}
                  </Badge>
                </div>
                <div className="flex flex-wrap gap-4 border-y border-white/[0.06] py-3 text-xs text-zinc-300">
                  <span>Date: {formatReadableDate(d.preferredDate)}</span>
                  <span>Time: {d.preferredTime}</span>
                  {d.selectedColor ? <span>Finish: {d.selectedColor}</span> : null}
                </div>
                {d.status !== 'Cancelled' && d.status !== 'Completed' ? (
                  <Button variant="danger" size="sm" onClick={() => handleCancelDrive(d.id)}>
                    Cancel Booking
                  </Button>
                ) : null}
              </div>
            ))}
          </div>
        )
      ) : null}

      {tab === 'enquiries' ? (
        loadingActivity ? (
          <p className="text-sm text-zinc-400">Loading your enquiries...</p>
        ) : enquiries.length === 0 ? (
          <div className="glass-panel rounded-2xl py-16 text-center px-6">
            <MessageSquare className="mx-auto mb-3 h-8 w-8 text-zinc-600" />
            <p className="font-display text-xl font-bold text-white">No enquiries submitted yet</p>
            <p className="mt-2 text-sm text-zinc-400">
              Submit an enquiry on any vehicle or offer page to track advisor responses here.
            </p>
            <Link to="/contact" className="mt-5 inline-block">
              <Button variant="outline">Contact Showroom</Button>
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {enquiries.map((e) => (
              <div key={e.id} className="studio-card rounded-2xl p-5 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Badge variant="outline">{e.enquiryType}</Badge>
                    <p className="mt-2 font-display text-base font-bold text-white">
                      {e.vehicleName || 'Showroom Enquiry'}
                    </p>
                  </div>
                  <Badge variant="emerald">{e.status}</Badge>
                </div>
                <p className="text-xs leading-relaxed text-zinc-300">{e.message}</p>
                <div className="flex items-center justify-between pt-2 text-[11px] text-zinc-500">
                  <span>{e.offerCode ? `Offer: ${e.offerCode}` : e.city}</span>
                  <span>{e.createdAt ? formatReadableDate(e.createdAt) : ''}</span>
                </div>
              </div>
            ))}
          </div>
        )
      ) : null}
    </div>
  );
}
