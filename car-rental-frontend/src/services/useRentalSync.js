import { useEffect, useState } from 'react';
import { rentalService } from './rentalService';

export function useRentalSync() {
  const [, setTick] = useState(0);
  useEffect(() => {
    return rentalService.subscribe(() => setTick((t) => t + 1));
  }, []);
}
