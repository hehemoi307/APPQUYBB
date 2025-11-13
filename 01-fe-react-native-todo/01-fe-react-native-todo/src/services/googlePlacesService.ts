import { GooglePlace, SearchFilter, LocationCoordinate, SearchResult } from '../types';

// Note: Trong môi trường production, bạn cần thêm Google Places API key vào file config
const GOOGLE_PLACES_API_KEY = 'YOUR_GOOGLE_PLACES_API_KEY'; // Thay thế bằng API key thật

export class GooglePlacesService {
  private static baseUrl = 'https://maps.googleapis.com/maps/api/place';

  // Tìm kiếm địa điểm gần đây
  static async searchNearby(
    location: LocationCoordinate,
    filter: SearchFilter,
    pageToken?: string
  ): Promise<SearchResult> {
    try {
      let url = `${this.baseUrl}/nearbysearch/json?`;
      
      const params = new URLSearchParams({
        location: `${location.latitude},${location.longitude}`,
        radius: (filter.radius || 5000).toString(),
        key: GOOGLE_PLACES_API_KEY,
      });

      // Thêm loại địa điểm
      if (filter.category) {
        params.append('type', filter.category);
      }

      // Thêm rating tối thiểu
      if (filter.minRating) {
        params.append('minprice', '0');
        params.append('maxprice', '4');
      }

      // Thêm chỉ mở cửa bây giờ
      if (filter.openNow) {
        params.append('opennow', 'true');
      }

      // Thêm sắp xếp
      if (filter.sortBy === 'rating') {
        params.append('rankby', 'prominence');
      } else if (filter.sortBy === 'distance') {
        params.append('rankby', 'distance');
      }

      // Thêm page token nếu có
      if (pageToken) {
        params.append('pagetoken', pageToken);
      }

      url += params.toString();

      const response = await fetch(url);
      const data = await response.json();

      if (data.status === 'OK') {
        // Lọc theo rating nếu có
        let places = data.results as GooglePlace[];
        
        if (filter.minRating) {
          places = places.filter(place => 
            place.rating && place.rating >= filter.minRating!
          );
        }

        // Sắp xếp theo yêu cầu
        places = this.sortPlaces(places, filter.sortBy, location);

        return {
          places,
          nextPageToken: data.next_page_token,
          status: data.status
        };
      } else {
        throw new Error(data.error_message || `API Error: ${data.status}`);
      }
    } catch (error) {
      console.error('Error searching nearby places:', error);
      throw error;
    }
  }

  // Tìm kiếm bằng text
  static async searchByText(
    query: string,
    location?: LocationCoordinate,
    filter?: Partial<SearchFilter>
  ): Promise<SearchResult> {
    try {
      let url = `${this.baseUrl}/textsearch/json?`;
      
      const params = new URLSearchParams({
        query,
        key: GOOGLE_PLACES_API_KEY,
      });

      if (location) {
        params.append('location', `${location.latitude},${location.longitude}`);
        params.append('radius', (filter?.radius || 50000).toString());
      }

      if (filter?.minRating) {
        params.append('minprice', '0');
        params.append('maxprice', '4');
      }

      if (filter?.openNow) {
        params.append('opennow', 'true');
      }

      url += params.toString();

      const response = await fetch(url);
      const data = await response.json();

      if (data.status === 'OK') {
        let places = data.results as GooglePlace[];
        
        if (filter?.minRating) {
          places = places.filter(place => 
            place.rating && place.rating >= filter.minRating!
          );
        }

        if (location && filter?.sortBy) {
          places = this.sortPlaces(places, filter.sortBy, location);
        }

        return {
          places,
          nextPageToken: data.next_page_token,
          status: data.status
        };
      } else {
        throw new Error(data.error_message || `API Error: ${data.status}`);
      }
    } catch (error) {
      console.error('Error searching places by text:', error);
      throw error;
    }
  }

  // Lấy chi tiết địa điểm
  static async getPlaceDetails(placeId: string): Promise<GooglePlace | null> {
    try {
      const url = `${this.baseUrl}/details/json?place_id=${placeId}&key=${GOOGLE_PLACES_API_KEY}&fields=name,formatted_address,geometry,rating,user_ratings_total,formatted_phone_number,website,opening_hours,photos,price_level,reviews`;

      const response = await fetch(url);
      const data = await response.json();

      if (data.status === 'OK') {
        return data.result as GooglePlace;
      } else {
        console.error('Error getting place details:', data.status);
        return null;
      }
    } catch (error) {
      console.error('Error getting place details:', error);
      return null;
    }
  }

  // Lấy URL ảnh từ photo reference
  static getPhotoUrl(photoReference: string, maxWidth: number = 400): string {
    return `${this.baseUrl}/photo?maxwidth=${maxWidth}&photoreference=${photoReference}&key=${GOOGLE_PLACES_API_KEY}`;
  }

  // Hàm sắp xếp địa điểm
  private static sortPlaces(
    places: GooglePlace[], 
    sortBy: string, 
    userLocation: LocationCoordinate
  ): GooglePlace[] {
    switch (sortBy) {
      case 'rating':
        return places.sort((a, b) => {
          const ratingA = a.rating || 0;
          const ratingB = b.rating || 0;
          return ratingB - ratingA;
        });
      
      case 'distance':
        return places.sort((a, b) => {
          const distA = this.calculateDistance(userLocation, {
            latitude: a.geometry.location.lat,
            longitude: a.geometry.location.lng
          });
          const distB = this.calculateDistance(userLocation, {
            latitude: b.geometry.location.lat,
            longitude: b.geometry.location.lng
          });
          return distA - distB;
        });
      
      case 'popularity':
        return places.sort((a, b) => {
          const popA = a.user_ratings_total || 0;
          const popB = b.user_ratings_total || 0;
          return popB - popA;
        });
      
      default:
        return places;
    }
  }

  // Tính khoảng cách giữa 2 điểm (Haversine formula)
  private static calculateDistance(point1: LocationCoordinate, point2: LocationCoordinate): number {
    const R = 6371; // Bán kính Trái Đất (km)
    const dLat = this.deg2rad(point2.latitude - point1.latitude);
    const dLon = this.deg2rad(point2.longitude - point1.longitude);
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(this.deg2rad(point1.latitude)) * Math.cos(this.deg2rad(point2.latitude)) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const distance = R * c;
    return distance;
  }

  private static deg2rad(deg: number): number {
    return deg * (Math.PI/180);
  }

  // Tìm kiếm địa điểm nổi bật theo danh mục
  static async searchHighRatedPlaces(
    location: LocationCoordinate,
    category: string,
    radius: number = 10000
  ): Promise<GooglePlace[]> {
    try {
      const filter: SearchFilter = {
        category,
        minRating: 4.0,
        radius,
        sortBy: 'rating'
      };

      const result = await this.searchNearby(location, filter);
      
      // Lấy top 10 địa điểm có rating cao nhất
      return result.places
        .filter(place => place.rating && place.rating >= 4.0)
        .slice(0, 10);
    } catch (error) {
      console.error('Error searching high rated places:', error);
      return [];
    }
  }
}