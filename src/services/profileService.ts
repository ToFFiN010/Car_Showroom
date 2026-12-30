import { isDjangoProvider } from '@/config/api';
import { isSupabaseConfigured, supabase } from '@/config/supabase';
import { djangoUpdateMe } from '@/services/djangoAuthService';
import type { UserProfile } from '@/types';
import type { User } from '@supabase/supabase-js';

export async function getUserProfile(user: User): Promise<UserProfile> {
  const fallback: UserProfile = {
    id: user.id,
    fullName:
      (user.user_metadata?.full_name as string | undefined) ||
      (user.user_metadata?.name as string | undefined) ||
      user.email?.split('@')[0] ||
      'AutoVogue Guest',
    email: user.email ?? '',
    phone: (user.user_metadata?.phone as string | undefined) ?? '',
    city: 'Mumbai',
    preferredBrand: 'Porsche',
    avatarUrl: (user.user_metadata?.avatar_url as string | undefined) ?? '',
    createdAt: user.created_at,
  };

  if (!isSupabaseConfigured || !supabase) return fallback;

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  if (error || !data) return fallback;

  return {
    id: data.id,
    fullName: data.full_name || fallback.fullName,
    email: data.email || fallback.email,
    phone: data.phone || fallback.phone,
    city: data.city || 'Mumbai',
    preferredBrand: data.preferred_brand || '',
    avatarUrl: data.avatar_url || fallback.avatarUrl,
    createdAt: data.created_at || fallback.createdAt,
  };
}

export async function updateUserProfile(
  userId: string,
  updates: Pick<UserProfile, 'fullName' | 'phone' | 'city' | 'preferredBrand'>
): Promise<{ error: string | null }> {
  if (isDjangoProvider) {
    const res = await djangoUpdateMe(updates);
    return { error: res.error };
  }

  if (!isSupabaseConfigured || !supabase) {
    return { error: 'Supabase is not configured. Add credentials to .env.local first.' };
  }

  const { error } = await supabase.from('profiles').upsert(
    {
      id: userId,
      full_name: updates.fullName.trim(),
      phone: updates.phone.trim(),
      city: updates.city.trim(),
      preferred_brand: updates.preferredBrand.trim(),
    },
    { onConflict: 'id' }
  );

  if (error) return { error: error.message };

  await supabase.auth.updateUser({
    data: {
      full_name: updates.fullName.trim(),
      phone: updates.phone.trim(),
    },
  });

  return { error: null };
}
