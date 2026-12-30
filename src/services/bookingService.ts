import { djangoFetch, isDjangoProvider } from '@/config/api';
import { isSupabaseConfigured, supabase } from '@/config/supabase';
import type { TestDriveBooking } from '@/types';

export async function createTestDriveBooking(
  booking: Omit<TestDriveBooking, 'id' | 'status' | 'createdAt'>,
  userId: string
): Promise<{ data: TestDriveBooking | null; error: string | null }> {
  if (isDjangoProvider) {
    const res = await djangoFetch<TestDriveBooking>('/test-drives/', {
      method: 'POST',
      body: JSON.stringify({
        vehicleId: booking.vehicleId || null,
        vehicleName: booking.vehicleName,
        fullName: booking.fullName.trim(),
        email: booking.email.trim(),
        phone: booking.phone.trim(),
        showroomLocation: booking.showroomLocation,
        preferredDate: booking.preferredDate,
        preferredTime: booking.preferredTime,
        selectedColor: booking.selectedColor ?? '',
        notes: booking.notes?.trim() ?? '',
      }),
    });
    return { data: res.data, error: res.error };
  }

  if (!isSupabaseConfigured || !supabase) {
    return {
      data: null,
      error: 'Live database connection is required to persist test drive bookings. Configure Supabase in .env.local.',
    };
  }

  const { data, error } = await supabase
    .from('test_drive_bookings')
    .insert({
      user_id: userId,
      vehicle_id: booking.vehicleId || null,
      vehicle_name: booking.vehicleName,
      full_name: booking.fullName.trim(),
      email: booking.email.trim(),
      phone: booking.phone.trim(),
      showroom_location: booking.showroomLocation,
      preferred_date: booking.preferredDate,
      preferred_time: booking.preferredTime,
      selected_color: booking.selectedColor ?? '',
      notes: booking.notes?.trim() ?? '',
      status: 'Pending',
    })
    .select('*')
    .single();

  if (error || !data) {
    return { data: null, error: error?.message ?? 'Unable to save booking. Please try again.' };
  }

  return {
    data: {
      id: data.id,
      userId: data.user_id,
      vehicleId: data.vehicle_id,
      vehicleName: data.vehicle_name,
      fullName: data.full_name,
      email: data.email,
      phone: data.phone,
      showroomLocation: data.showroom_location,
      preferredDate: data.preferred_date,
      preferredTime: data.preferred_time,
      selectedColor: data.selected_color,
      notes: data.notes,
      status: data.status,
      createdAt: data.created_at,
    },
    error: null,
  };
}

export async function getUserTestDrives(userId: string): Promise<TestDriveBooking[]> {
  if (isDjangoProvider) {
    const res = await djangoFetch<TestDriveBooking[]>('/test-drives/');
    return !res.error && Array.isArray(res.data) ? res.data : [];
  }

  if (!isSupabaseConfigured || !supabase) return [];

  const { data, error } = await supabase
    .from('test_drive_bookings')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error || !data) return [];

  return data.map((row) => ({
    id: row.id,
    userId: row.user_id,
    vehicleId: row.vehicle_id,
    vehicleName: row.vehicle_name,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
    showroomLocation: row.showroom_location,
    preferredDate: row.preferred_date,
    preferredTime: row.preferred_time,
    selectedColor: row.selected_color,
    notes: row.notes,
    status: row.status,
    createdAt: row.created_at,
  }));
}

export async function cancelTestDrive(
  bookingId: string,
  userId: string
): Promise<{ error: string | null }> {
  if (isDjangoProvider) {
    const res = await djangoFetch(`/test-drives/${encodeURIComponent(bookingId)}/cancel/`, {
      method: 'PATCH',
    });
    return { error: res.error };
  }

  if (!isSupabaseConfigured || !supabase) {
    return { error: 'Supabase is not configured.' };
  }

  const { error } = await supabase
    .from('test_drive_bookings')
    .update({ status: 'Cancelled' })
    .eq('id', bookingId)
    .eq('user_id', userId);

  return { error: error ? error.message : null };
}
