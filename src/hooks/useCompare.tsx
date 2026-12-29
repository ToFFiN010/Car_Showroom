import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { Vehicle } from '@/types';
import { useToast } from '@/hooks/useToast';

interface CompareContextValue {
  compareList: Vehicle[];
  isCompared: (id: string) => boolean;
  toggleCompare: (vehicle: Vehicle) => void;
  removeCompare: (id: string) => void;
  clearCompare: () => void;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
}

const CompareContext = createContext<CompareContextValue | undefined>(undefined);

export function CompareProvider({ children }: { children: ReactNode }) {
  const { info } = useToast();
  const [compareList, setCompareList] = useState<Vehicle[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isCompared = useCallback(
    (id: string) => compareList.some((item) => item.id === id),
    [compareList]
  );

  const toggleCompare = useCallback(
    (vehicle: Vehicle) => {
      setCompareList((prev) => {
        if (prev.some((v) => v.id === vehicle.id)) {
          return prev.filter((v) => v.id !== vehicle.id);
        }
        if (prev.length >= 3) {
          info('Compare limit reached', 'You can compare up to 3 vehicles side by side.');
          return prev;
        }
        return [...prev, vehicle];
      });
    },
    [info]
  );

  const removeCompare = useCallback((id: string) => {
    setCompareList((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearCompare = useCallback(() => {
    setCompareList([]);
    setDrawerOpen(false);
  }, []);

  const value = useMemo(
    () => ({
      compareList,
      isCompared,
      toggleCompare,
      removeCompare,
      clearCompare,
      drawerOpen,
      setDrawerOpen,
    }),
    [compareList, isCompared, toggleCompare, removeCompare, clearCompare, drawerOpen]
  );

  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
}

export function useCompare(): CompareContextValue {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error('useCompare must be used within a CompareProvider.');
  return ctx;
}
