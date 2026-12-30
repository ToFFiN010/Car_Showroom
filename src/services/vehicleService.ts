import { djangoFetch, isDjangoProvider } from '@/config/api';
import { isSupabaseConfigured, supabase } from '@/config/supabase';
import { DEMO_VEHICLES } from '@/data/demoVehicles';
import { DEMO_OFFERS } from '@/data/showroomData';
import type { ShowroomOffer, Vehicle, VehicleColor, VehicleFeatureGroup } from '@/types';

function mapVehicleRow(row: Record<string, unknown>): Vehicle {
  return {
    id: String(row.id),
    slug: String(row.slug),
    brand: String(row.brand),
    model: String(row.model),
    variant: String(row.variant ?? ''),
    year: Number(row.year),
    priceInr: Number(row.price_inr),
    bodyType: String(row.body_type),
    fuelType: row.fuel_type as Vehicle['fuelType'],
    transmission: row.transmission as Vehicle['transmission'],
    mileage: String(row.mileage),
    engine: String(row.engine),
    power: String(row.power),
    torque: String(row.torque),
    acceleration: String(row.acceleration),
    topSpeed: String(row.top_speed),
    drivetrain: String(row.drivetrain),
    seating: Number(row.seating ?? 5),
    groundClearance: String(row.ground_clearance ?? ''),
    bootSpace: String(row.boot_space ?? ''),
    safetyRating: String(row.safety_rating ?? '5 Star'),
    heroImage: String(row.hero_image),
    gallery: Array.isArray(row.gallery) ? (row.gallery as string[]) : [String(row.hero_image)],
    colors: Array.isArray(row.colors) ? (row.colors as VehicleColor[]) : [],
    features: Array.isArray(row.features) ? (row.features as VehicleFeatureGroup[]) : [],
    highlights: Array.isArray(row.highlights) ? (row.highlights as string[]) : [],
    description: String(row.description),
    badge: row.badge ? String(row.badge) : undefined,
    isFeatured: Boolean(row.is_featured),
    isNewArrival: Boolean(row.is_new_arrival),
    isBestSeller: Boolean(row.is_best_seller),
    isDemo: Boolean(row.is_demo ?? false),
    stockStatus: (row.stock_status as Vehicle['stockStatus']) ?? 'Available',
    location: String(row.location ?? 'Mumbai Flagship'),
  };
}

export async function fetchVehicles(): Promise<{ vehicles: Vehicle[]; isDemoSource: boolean }> {
  if (isDjangoProvider) {
    const res = await djangoFetch<Vehicle[]>('/vehicles/', {}, { auth: false });
    if (!res.error && Array.isArray(res.data) && res.data.length > 0) {
      return {
        vehicles: res.data,
        isDemoSource: res.data.some((v) => v.isDemo),
      };
    }
    return { vehicles: DEMO_VEHICLES, isDemoSource: true };
  }

  if (!isSupabaseConfigured || !supabase) {
    return { vehicles: DEMO_VEHICLES, isDemoSource: true };
  }

  try {
    const { data, error } = await supabase
      .from('vehicles')
      .select('*')
      .order('is_featured', { ascending: false })
      .order('year', { ascending: false });

    if (error || !data || data.length === 0) {
      return { vehicles: DEMO_VEHICLES, isDemoSource: true };
    }

    const mapped = data.map((row) => mapVehicleRow(row as Record<string, unknown>));
    return {
      vehicles: mapped,
      isDemoSource: mapped.some((v) => v.isDemo),
    };
  } catch {
    return { vehicles: DEMO_VEHICLES, isDemoSource: true };
  }
}

export async function fetchVehicleBySlug(
  slug: string
): Promise<{ vehicle: Vehicle | null; isDemoSource: boolean }> {
  if (isDjangoProvider) {
    const res = await djangoFetch<Vehicle>(
      `/vehicles/${encodeURIComponent(slug)}/`,
      {},
      { auth: false }
    );
    if (!res.error && res.data) {
      return { vehicle: res.data, isDemoSource: res.data.isDemo };
    }
    if (res.status === 404) {
      return { vehicle: null, isDemoSource: false };
    }
    const demo = DEMO_VEHICLES.find((item) => item.slug === slug || item.id === slug) ?? null;
    return { vehicle: demo, isDemoSource: true };
  }

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('vehicles')
        .select('*')
        .eq('slug', slug)
        .maybeSingle();
      if (!error && data) {
        const v = mapVehicleRow(data as Record<string, unknown>);
        return { vehicle: v, isDemoSource: v.isDemo };
      }
    } catch {
      // Fall through cleanly to demo catalog lookup
    }
  }

  const demo = DEMO_VEHICLES.find((item) => item.slug === slug || item.id === slug) ?? null;
  return { vehicle: demo, isDemoSource: true };
}

export async function fetchOffers(): Promise<{ offers: ShowroomOffer[]; isDemoSource: boolean }> {
  if (isDjangoProvider) {
    const res = await djangoFetch<ShowroomOffer[]>('/offers/', {}, { auth: false });
    if (!res.error && Array.isArray(res.data) && res.data.length > 0) {
      return { offers: res.data, isDemoSource: false };
    }
    return { offers: DEMO_OFFERS, isDemoSource: true };
  }

  if (!isSupabaseConfigured || !supabase) {
    return { offers: DEMO_OFFERS, isDemoSource: true };
  }

  try {
    const { data, error } = await supabase
      .from('offers')
      .select('*')
      .eq('is_active', true)
      .order('valid_until', { ascending: true });

    if (error || !data || data.length === 0) {
      return { offers: DEMO_OFFERS, isDemoSource: true };
    }

    return {
      offers: data.map((row) => ({
        id: String(row.id),
        title: String(row.title),
        subtitle: String(row.subtitle),
        description: String(row.description),
        code: String(row.code),
        discountLabel: String(row.discount_label),
        validUntil: String(row.valid_until),
        applicableBrands: Array.isArray(row.applicable_brands)
          ? (row.applicable_brands as string[])
          : [],
        image: String(row.image),
        terms: String(row.terms ?? ''),
        isActive: Boolean(row.is_active),
      })),
      isDemoSource: false,
    };
  } catch {
    return { offers: DEMO_OFFERS, isDemoSource: true };
  }
}
