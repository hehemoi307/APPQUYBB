// Maps service for map integration and GPS functionality
// Supports Google Maps, Apple Maps, and offline maps

import * as Location from 'expo-location';

export interface MapCoordinate {
  latitude: number;
  longitude: number;
}

export interface MapLocation {
  coordinate: MapCoordinate;
  address?: string;
  name?: string;
  description?: string;
}

export interface MapRoute {
  coordinates: MapCoordinate[];
  distance: number; // in kilometers
  duration: number; // in minutes
  instructions: string[];
}

export interface NearbyPlace {
  id: string;
  name: string;
  coordinate: MapCoordinate;
  category: PlaceCategory;
  rating?: number;
  distance: number; // in meters
  isOpen?: boolean;
  address?: string;
  phone?: string;
  website?: string;
}

export type PlaceCategory = 
  | 'restaurant'
  | 'hotel'
  | 'attraction'
  | 'hospital'
  | 'pharmacy'
  | 'bank'
  | 'gas_station'
  | 'shopping'
  | 'transport';

export interface MapSettings {
  showTraffic: boolean;
  show3D: boolean;
  showCompass: boolean;
  followUser: boolean;
  offlineMode: boolean;
}

export interface OfflineMapRegion {
  name: string;
  bounds: {
    northeast: MapCoordinate;
    southwest: MapCoordinate;
  };
  downloadSize: number; // in MB
  isDownloaded: boolean;
}

export class MapsService {
  private static currentLocation: MapLocation | null = null;
  private static watchId: Location.LocationSubscription | null = null;

  // Location Services
  static async requestLocationPermission(): Promise<boolean> {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('Error requesting location permission:', error);
      return false;
    }
  }

  static async getCurrentLocation(): Promise<MapLocation | null> {
    try {
      const hasPermission = await this.requestLocationPermission();
      if (!hasPermission) {
        throw new Error('Location permission denied');
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const coordinate: MapCoordinate = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };

      // Get address from coordinates
      const address = await this.getAddressFromCoordinates(coordinate);

      this.currentLocation = {
        coordinate,
        address,
        name: 'Vị trí hiện tại',
      };

      return this.currentLocation;
    } catch (error) {
      console.error('Error getting current location:', error);
      return null;
    }
  }

  static async watchLocation(
    callback: (location: MapLocation) => void,
    options?: {
      accuracy?: Location.LocationAccuracy;
      timeInterval?: number;
      distanceInterval?: number;
    }
  ): Promise<boolean> {
    try {
      const hasPermission = await this.requestLocationPermission();
      if (!hasPermission) {
        return false;
      }

      this.watchId = await Location.watchPositionAsync(
        {
          accuracy: options?.accuracy || Location.Accuracy.High,
          timeInterval: options?.timeInterval || 5000,
          distanceInterval: options?.distanceInterval || 10,
        },
        async (location) => {
          const coordinate: MapCoordinate = {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          };

          const address = await this.getAddressFromCoordinates(coordinate);

          const mapLocation: MapLocation = {
            coordinate,
            address,
            name: 'Vị trí hiện tại',
          };

          this.currentLocation = mapLocation;
          callback(mapLocation);
        }
      );

      return true;
    } catch (error) {
      console.error('Error watching location:', error);
      return false;
    }
  }

  static stopWatchingLocation(): void {
    if (this.watchId) {
      this.watchId.remove();
      this.watchId = null;
    }
  }

  // Geocoding Services
  static async getAddressFromCoordinates(coordinate: MapCoordinate): Promise<string> {
    try {
      const results = await Location.reverseGeocodeAsync(coordinate);
      
      if (results.length > 0) {
        const result = results[0];
        const addressParts = [
          result.streetNumber,
          result.street,
          result.district,
          result.city,
          result.region,
          result.country
        ].filter(Boolean);
        
        return addressParts.join(', ');
      }

      return `${coordinate.latitude.toFixed(6)}, ${coordinate.longitude.toFixed(6)}`;
    } catch (error) {
      console.error('Error getting address:', error);
      return `${coordinate.latitude.toFixed(6)}, ${coordinate.longitude.toFixed(6)}`;
    }
  }

  static async getCoordinatesFromAddress(address: string): Promise<MapCoordinate | null> {
    try {
      const results = await Location.geocodeAsync(address);
      
      if (results.length > 0) {
        return {
          latitude: results[0].latitude,
          longitude: results[0].longitude,
        };
      }

      return null;
    } catch (error) {
      console.error('Error getting coordinates:', error);
      return null;
    }
  }

  // Distance and Route Calculation
  static calculateDistance(point1: MapCoordinate, point2: MapCoordinate): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.toRadians(point2.latitude - point1.latitude);
    const dLon = this.toRadians(point2.longitude - point1.longitude);
    
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRadians(point1.latitude)) * 
      Math.cos(this.toRadians(point2.latitude)) * 
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private static toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  static async getRoute(origin: MapCoordinate, destination: MapCoordinate): Promise<MapRoute | null> {
    try {
      // This is a simplified route calculation
      // In a real app, you would use Google Directions API or similar service
      
      const distance = this.calculateDistance(origin, destination);
      const duration = distance * 2; // Rough estimate: 30 km/h average speed
      
      // Create a simple straight line route (in real app, use proper routing service)
      const coordinates = [origin, destination];
      
      const instructions = [
        'Bắt đầu từ điểm xuất phát',
        `Di chuyển ${distance.toFixed(1)} km về phía ${this.getDirection(origin, destination)}`,
        'Đến điểm đích'
      ];

      return {
        coordinates,
        distance,
        duration,
        instructions,
      };
    } catch (error) {
      console.error('Error getting route:', error);
      return null;
    }
  }

  private static getDirection(origin: MapCoordinate, destination: MapCoordinate): string {
    const deltaLat = destination.latitude - origin.latitude;
    const deltaLon = destination.longitude - origin.longitude;
    
    const angle = Math.atan2(deltaLon, deltaLat) * 180 / Math.PI;
    
    if (angle >= -22.5 && angle <= 22.5) return 'Bắc';
    if (angle > 22.5 && angle <= 67.5) return 'Đông Bắc';
    if (angle > 67.5 && angle <= 112.5) return 'Đông';
    if (angle > 112.5 && angle <= 157.5) return 'Đông Nam';
    if (angle > 157.5 || angle <= -157.5) return 'Nam';
    if (angle > -157.5 && angle <= -112.5) return 'Tây Nam';
    if (angle > -112.5 && angle <= -67.5) return 'Tây';
    return 'Tây Bắc';
  }

  // Nearby Places (Mock data for demo)
  static async findNearbyPlaces(
    coordinate: MapCoordinate, 
    category: PlaceCategory, 
    radius: number = 1000 // meters
  ): Promise<NearbyPlace[]> {
    try {
      // Mock data - in real app, use Google Places API or similar
      const mockPlaces: NearbyPlace[] = [
        {
          id: 'restaurant_001',
          name: 'Nhà hàng Phố Cổ',
          coordinate: {
            latitude: coordinate.latitude + 0.001,
            longitude: coordinate.longitude + 0.001,
          },
          category: 'restaurant',
          rating: 4.5,
          distance: 150,
          isOpen: true,
          address: '15 Phố Cổ, Hoàn Kiếm, Hà Nội',
          phone: '024-3828-xxxx'
        },
        {
          id: 'hotel_001',
          name: 'Khách sạn Silk Path',
          coordinate: {
            latitude: coordinate.latitude - 0.002,
            longitude: coordinate.longitude + 0.002,
          },
          category: 'hotel',
          rating: 4.8,
          distance: 300,
          isOpen: true,
          address: 'Phố Hàng Bông, Hoàn Kiếm, Hà Nội',
          phone: '024-3935-xxxx'
        },
        {
          id: 'attraction_001',
          name: 'Hồ Hoàn Kiếm',
          coordinate: {
            latitude: coordinate.latitude + 0.003,
            longitude: coordinate.longitude - 0.001,
          },
          category: 'attraction',
          rating: 4.7,
          distance: 400,
          isOpen: true,
          address: 'Hoàn Kiếm, Hà Nội'
        }
      ];

      // Filter by category and radius
      return mockPlaces.filter(place => 
        (category ? place.category === category : true) &&
        place.distance <= radius
      );
    } catch (error) {
      console.error('Error finding nearby places:', error);
      return [];
    }
  }

  // Map Navigation
  static openInMaps(coordinate: MapCoordinate, label?: string): void {
    const url = this.getMapUrl(coordinate, label);
    // In React Native, you would use Linking.openURL(url)
    console.log(`Opening maps with URL: ${url}`);
  }

  private static getMapUrl(coordinate: MapCoordinate, label?: string): string {
    const { latitude, longitude } = coordinate;
    const encodedLabel = label ? encodeURIComponent(label) : '';
    
    // iOS uses Apple Maps, Android uses Google Maps
    const isIOS = false; // You would detect platform here
    
    if (isIOS) {
      return `http://maps.apple.com/?ll=${latitude},${longitude}&q=${encodedLabel}`;
    } else {
      return `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}&query_place_id=${encodedLabel}`;
    }
  }

  static getDirections(origin: MapCoordinate, destination: MapCoordinate): void {
    const url = this.getDirectionsUrl(origin, destination);
    // In React Native, you would use Linking.openURL(url)
    console.log(`Opening directions with URL: ${url}`);
  }

  private static getDirectionsUrl(origin: MapCoordinate, destination: MapCoordinate): string {
    const isIOS = false; // You would detect platform here
    
    if (isIOS) {
      return `http://maps.apple.com/?saddr=${origin.latitude},${origin.longitude}&daddr=${destination.latitude},${destination.longitude}`;
    } else {
      return `https://www.google.com/maps/dir/?api=1&origin=${origin.latitude},${origin.longitude}&destination=${destination.latitude},${destination.longitude}`;
    }
  }

  // Offline Maps (Mock implementation)
  static async getAvailableOfflineRegions(): Promise<OfflineMapRegion[]> {
    return [
      {
        name: 'Hà Nội',
        bounds: {
          northeast: { latitude: 21.0870, longitude: 105.8841 },
          southwest: { latitude: 20.9730, longitude: 105.7788 }
        },
        downloadSize: 45,
        isDownloaded: false
      },
      {
        name: 'TP. Hồ Chí Minh',
        bounds: {
          northeast: { latitude: 10.8621, longitude: 106.7979 },
          southwest: { latitude: 10.6968, longitude: 106.6289 }
        },
        downloadSize: 52,
        isDownloaded: true
      }
    ];
  }

  static async downloadOfflineMap(regionName: string): Promise<boolean> {
    try {
      // Mock download process
      console.log(`Downloading offline map for ${regionName}...`);
      
      // Simulate download time
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      console.log(`Offline map for ${regionName} downloaded successfully`);
      return true;
    } catch (error) {
      console.error('Error downloading offline map:', error);
      return false;
    }
  }

  // Map Utilities
  static formatCoordinate(coordinate: MapCoordinate): string {
    const latDir = coordinate.latitude >= 0 ? 'N' : 'S';
    const lonDir = coordinate.longitude >= 0 ? 'E' : 'W';
    
    return `${Math.abs(coordinate.latitude).toFixed(6)}°${latDir}, ${Math.abs(coordinate.longitude).toFixed(6)}°${lonDir}`;
  }

  static isValidCoordinate(coordinate: MapCoordinate): boolean {
    return (
      coordinate.latitude >= -90 && 
      coordinate.latitude <= 90 &&
      coordinate.longitude >= -180 && 
      coordinate.longitude <= 180
    );
  }

  static getBounds(coordinates: MapCoordinate[]): {
    northeast: MapCoordinate;
    southwest: MapCoordinate;
  } | null {
    if (coordinates.length === 0) return null;

    const latitudes = coordinates.map(coord => coord.latitude);
    const longitudes = coordinates.map(coord => coord.longitude);

    return {
      northeast: {
        latitude: Math.max(...latitudes),
        longitude: Math.max(...longitudes),
      },
      southwest: {
        latitude: Math.min(...latitudes),
        longitude: Math.min(...longitudes),
      }
    };
  }
}

export default MapsService;