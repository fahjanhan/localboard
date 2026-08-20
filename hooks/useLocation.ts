import { useState, useEffect, useCallback } from 'react';
import { getCurrentLocation, requestLocationPermission } from '../utils/location';
import type { UserLocation } from '../lib/types';

interface LocationState {
  location: UserLocation | null;
  loading: boolean;
  error: string | null;
  permissionGranted: boolean;
  refresh: () => Promise<void>;
  requestPermission: () => Promise<boolean>;
}

export function useLocation(): LocationState {
  const [location, setLocation] = useState<UserLocation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [permissionGranted, setPermissionGranted] = useState(false);

  const fetchLocation = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const loc = await getCurrentLocation();
      if (loc) {
        setLocation(loc);
        setPermissionGranted(true);
      } else {
        setError('Location unavailable');
      }
    } catch (err) {
      setError('Failed to get location');
    } finally {
      setLoading(false);
    }
  }, []);

  const requestPermission = useCallback(async () => {
    const granted = await requestLocationPermission();
    setPermissionGranted(granted);
    if (granted) {
      await fetchLocation();
    }
    return granted;
  }, [fetchLocation]);

  useEffect(() => {
    requestPermission();
  }, []);

  return {
    location,
    loading,
    error,
    permissionGranted,
    refresh: fetchLocation,
    requestPermission,
  };
}
