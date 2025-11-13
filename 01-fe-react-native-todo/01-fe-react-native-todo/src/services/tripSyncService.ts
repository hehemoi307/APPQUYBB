import AsyncStorage from '@react-native-async-storage/async-storage';
import apiService from './apiService';

const PENDING_TRIPS_KEY = 'PENDING_TRIPS_V1';

export type PendingTrip = {
  id: string; // local id
  name: string;
  destination: string;
  startDate: string;
  endDate: string;
  budget: number;
  createdByUserID?: number | string;
  images?: string[];
  createdAt?: string;
};

export async function savePendingTrip(trip: PendingTrip) {
  try {
    const raw = await AsyncStorage.getItem(PENDING_TRIPS_KEY);
    const list: PendingTrip[] = raw ? JSON.parse(raw) : [];
    await AsyncStorage.setItem(PENDING_TRIPS_KEY, JSON.stringify([trip, ...list]));
  } catch (err) {
    console.warn('savePendingTrip error', err);
  }
}

export async function getPendingTrips(): Promise<PendingTrip[]> {
  try {
    const raw = await AsyncStorage.getItem(PENDING_TRIPS_KEY);
    const list: PendingTrip[] = raw ? JSON.parse(raw) : [];
    return list;
  } catch (err) {
    console.warn('getPendingTrips error', err);
    return [];
  }
}

export async function clearPendingTrips() {
  try {
    await AsyncStorage.removeItem(PENDING_TRIPS_KEY);
  } catch (err) {
    console.warn('clearPendingTrips error', err);
  }
}

// Try to sync pending trips to server. Returns array of results.
export async function syncPendingTrips(): Promise<
  { success: boolean; trip?: PendingTrip; error?: any }[]
> {
  const pending = await getPendingTrips();
  const results: { success: boolean; trip?: PendingTrip; error?: any }[] = [];

  if (pending.length === 0) return results;

  for (const p of pending) {
    try {
      const payload = {
        name: p.name,
        destination: p.destination,
        startDate: p.startDate,
        endDate: p.endDate,
        budget: p.budget,
        createdByUserID: p.createdByUserID,
      };
      const resp = await apiService.post('/trips', payload, { requireAuth: false });
      if (resp.success) {
        results.push({ success: true, trip: p });
      } else {
        results.push({ success: false, trip: p, error: resp.error });
      }
    } catch (err) {
      results.push({ success: false, trip: p, error: err });
    }
  }

  // Remove successful ones
  const failed = results.filter((r) => !r.success).map((r) => r.trip) as PendingTrip[];
  try {
    await AsyncStorage.setItem(PENDING_TRIPS_KEY, JSON.stringify(failed));
  } catch (err) {
    console.warn('syncPendingTrips save failed list', err);
  }

  return results;
}

export default { savePendingTrip, getPendingTrips, clearPendingTrips, syncPendingTrips };
