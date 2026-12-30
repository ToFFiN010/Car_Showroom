import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '@/auth/AuthContext';
import { addFavorite, fetchFavoriteIds, removeFavorite } from '@/services/favoriteService';
import { useToast } from '@/hooks/useToast';

export function useFavorites() {
  const { user, isConfigured } = useAuth();
  const { success, info, error: showError } = useToast();
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const favoriteIdsRef = useRef<string[]>([]);

  useEffect(() => {
    favoriteIdsRef.current = favoriteIds;
  }, [favoriteIds]);

  useEffect(() => {
    if (!user || !isConfigured) {
      setFavoriteIds([]);
      return;
    }
    let active = true;
    setLoading(true);
    fetchFavoriteIds(user.id)
      .then((ids) => {
        if (active) setFavoriteIds(ids);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user, isConfigured]);

  const isFavorite = useCallback(
    (vehicleId: string) => favoriteIds.includes(vehicleId),
    [favoriteIds]
  );

  const toggleFavorite = useCallback(
    async (vehicleId: string, vehicleName: string) => {
      if (!user || !isConfigured) {
        info('Database not connected', 'Configure Supabase to persist saved vehicles.');
        return;
      }

      const currentlySaved = favoriteIdsRef.current.includes(vehicleId);
      setFavoriteIds((prev) =>
        currentlySaved ? prev.filter((id) => id !== vehicleId) : [...prev, vehicleId]
      );

      const res = currentlySaved
        ? await removeFavorite(user.id, vehicleId)
        : await addFavorite(user.id, vehicleId);

      if (res.error) {
        setFavoriteIds((prev) =>
          currentlySaved ? [...prev, vehicleId] : prev.filter((id) => id !== vehicleId)
        );
        showError('Could not update saved list', res.error);
        return;
      }

      if (currentlySaved) {
        info('Removed from Garage', `${vehicleName} removed from saved vehicles.`);
      } else {
        success('Saved to Garage', `${vehicleName} added to your account wishlist.`);
      }
    },
    [isConfigured, user, info, success, showError]
  );

  return { favoriteIds, isFavorite, toggleFavorite, loading };
}
