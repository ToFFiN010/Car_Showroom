import { useEffect, useState } from 'react';
import { fetchOffers, fetchVehicles } from '@/services/vehicleService';
import type { ShowroomOffer, Vehicle } from '@/types';
import { DEMO_VEHICLES } from '@/data/demoVehicles';
import { DEMO_OFFERS } from '@/data/showroomData';

export function useVehicles() {
  const [vehicles, setVehicles] = useState<Vehicle[]>(DEMO_VEHICLES);
  const [loading, setLoading] = useState(true);
  const [isDemoSource, setIsDemoSource] = useState(true);

  useEffect(() => {
    let active = true;
    fetchVehicles()
      .then((res) => {
        if (!active) return;
        setVehicles(res.vehicles);
        setIsDemoSource(res.isDemoSource);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return { vehicles, loading, isDemoSource };
}

export function useOffers() {
  const [offers, setOffers] = useState<ShowroomOffer[]>(DEMO_OFFERS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchOffers()
      .then((res) => {
        if (active) setOffers(res.offers);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return { offers, loading };
}
