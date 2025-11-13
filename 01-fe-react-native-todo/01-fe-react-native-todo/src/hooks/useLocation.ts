import { useState, useEffect } from 'react';
import * as Location from 'expo-location';
import { LocationCoordinate } from '../types';

export interface UseLocationReturn {
  location: LocationCoordinate | null;
  loading: boolean;
  error: string | null;
  requestPermission: () => Promise<void>;
  getCurrentLocation: () => Promise<void>;
}

export const useLocation = (): UseLocationReturn => {
  const [location, setLocation] = useState<LocationCoordinate | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const requestPermission = async () => {
    try {
      setLoading(true);
      setError(null);

      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        setError('Cần cấp quyền truy cập vị trí để sử dụng tính năng này');
        return;
      }

      await getCurrentLocation();
    } catch (err) {
      setError('Không thể lấy quyền truy cập vị trí');
      console.error('Location permission error:', err);
    } finally {
      setLoading(false);
    }
  };

  const getCurrentLocation = async () => {
    try {
      setLoading(true);
      setError(null);

      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      setLocation({
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
      });
    } catch (err) {
      setError('Không thể lấy vị trí hiện tại');
      console.error('Get location error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Kiểm tra quyền khi component mount
    const checkPermission = async () => {
      const { status } = await Location.getForegroundPermissionsAsync();
      if (status === 'granted') {
        getCurrentLocation();
      }
    };

    checkPermission();
  }, []);

  return {
    location,
    loading,
    error,
    requestPermission,
    getCurrentLocation,
  };
};