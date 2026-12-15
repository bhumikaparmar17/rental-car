import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { api, DATA } from '../services/api';

const EVERY_MS = 15000;

// Other people change the same data (a driver goes online, a customer pays), so the open
// screens reload it now and then, while the tab is visible. Only what is on screen reloads.
export function useLiveRefresh() {
  const dispatch = useDispatch();
  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible' && navigator.onLine) {
        dispatch(api.util.invalidateTags(DATA));
      }
    }, EVERY_MS);
    return () => clearInterval(timer);
  }, [dispatch]);
}
