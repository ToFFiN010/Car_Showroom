import { djangoFetch, isDjangoProvider } from '@/config/api';
import { isSupabaseConfigured, supabase } from '@/config/supabase';
import type { EnquiryRecord } from '@/types';

export async function createEnquiry(
  enquiry: Omit<EnquiryRecord, 'id' | 'status' | 'createdAt'>,
  userId: string
): Promise<{ data: EnquiryRecord | null; error: string | null }> {
  if (isDjangoProvider) {
    const res = await djangoFetch<EnquiryRecord>('/enquiries/', {
      method: 'POST',
      body: JSON.stringify({
        vehicleId: enquiry.vehicleId || null,
        vehicleName: enquiry.vehicleName ?? '',
        enquiryType: enquiry.enquiryType,
        fullName: enquiry.fullName.trim(),
        email: enquiry.email.trim(),
        phone: enquiry.phone.trim(),
        city: enquiry.city?.trim() ?? '',
        message: enquiry.message.trim(),
        offerCode: enquiry.offerCode?.trim() ?? '',
      }),
    });
    return { data: res.data, error: res.error };
  }

  if (!isSupabaseConfigured || !supabase) {
    return {
      data: null,
      error: 'Live database connection is required to submit enquiries. Configure Supabase in .env.local.',
    };
  }

  const { data, error } = await supabase
    .from('enquiries')
    .insert({
      user_id: userId,
      vehicle_id: enquiry.vehicleId || null,
      vehicle_name: enquiry.vehicleName ?? '',
      enquiry_type: enquiry.enquiryType,
      full_name: enquiry.fullName.trim(),
      email: enquiry.email.trim(),
      phone: enquiry.phone.trim(),
      city: enquiry.city?.trim() ?? '',
      message: enquiry.message.trim(),
      offer_code: enquiry.offerCode?.trim() ?? '',
      status: 'Received',
    })
    .select('*')
    .single();

  if (error || !data) {
    return { data: null, error: error?.message ?? 'Unable to submit enquiry. Please try again.' };
  }

  return {
    data: {
      id: data.id,
      userId: data.user_id,
      vehicleId: data.vehicle_id,
      vehicleName: data.vehicle_name,
      enquiryType: data.enquiry_type,
      fullName: data.full_name,
      email: data.email,
      phone: data.phone,
      city: data.city,
      message: data.message,
      offerCode: data.offer_code,
      status: data.status,
      createdAt: data.created_at,
    },
    error: null,
  };
}

export async function getUserEnquiries(userId: string): Promise<EnquiryRecord[]> {
  if (isDjangoProvider) {
    const res = await djangoFetch<EnquiryRecord[]>('/enquiries/');
    return !res.error && Array.isArray(res.data) ? res.data : [];
  }

  if (!isSupabaseConfigured || !supabase) return [];

  const { data, error } = await supabase
    .from('enquiries')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error || !data) return [];

  return data.map((row) => ({
    id: row.id,
    userId: row.user_id,
    vehicleId: row.vehicle_id,
    vehicleName: row.vehicle_name,
    enquiryType: row.enquiry_type,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
    city: row.city,
    message: row.message,
    offerCode: row.offer_code,
    status: row.status,
    createdAt: row.created_at,
  }));
}

export async function subscribeNewsletter(email: string): Promise<{ error: string | null }> {
  if (isDjangoProvider) {
    const res = await djangoFetch(
      '/newsletter/',
      {
        method: 'POST',
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      },
      { auth: false }
    );
    return { error: res.error };
  }

  if (!isSupabaseConfigured || !supabase) {
    return { error: 'Configure Supabase in .env.local to save newsletter subscriptions.' };
  }

  const { error } = await supabase
    .from('newsletter_subscribers')
    .insert({ email: email.trim().toLowerCase() });

  if (error) {
    if (error.code === '23505') {
      return { error: 'You are already subscribed to AutoVogue private dispatches.' };
    }
    return { error: error.message };
  }
  return { error: null };
}
