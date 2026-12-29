import { isSupabaseConfigured, supabase } from '@/config/supabase';

export async function fetchFavoriteIds(userId: string): Promise<string[]> {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase
    .from('favorites')
    .select('vehicle_id')
    .eq('user_id', userId);
  if (error || !data) return [];
  return data.map((row) => String(row.vehicle_id));
}

export async function addFavorite(userId: string, vehicleId: string): Promise<{ error: string | null }> {
  if (!isSupabaseConfigured || !supabase) {
    return { error: 'Supabase is not configured.' };
  }
  const { error } = await supabase
    .from('favorites')
    .upsert({ user_id: userId, vehicle_id: vehicleId }, { onConflict: 'user_id,vehicle_id' });
  return { error: error ? error.message : null };
}

export async function removeFavorite(userId: string, vehicleId: string): Promise<{ error: string | null }> {
  if (!isSupabaseConfigured || !supabase) {
    return { error: 'Supabase is not configured.' };
  }
  const { error } = await supabase
    .from('favorites')
    .delete()
    .eq('user_id', userId)
    .eq('vehicle_id', vehicleId);
  return { error: error ? error.message : null };
}
