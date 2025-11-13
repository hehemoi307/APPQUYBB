import axios from 'axios';

// Thay thế bằng API Key thực của bạn từ Google Cloud Console
const GOOGLE_PLACES_API_KEY = 'YOUR_GOOGLE_PLACES_API_KEY';
const BASE_URL = 'https://maps.googleapis.com/maps/api/place';

export interface GooglePlace {
  place_id: string;
  name: string;
  rating?: number;
  user_ratings_total?: number;
  vicinity: string;
  geometry: {
    location: {
      lat: number;
      lng: number;
    };
  };
  types: string[];
  photos?: Array<{
    photo_reference: string;
    height: number;
    width: number;
  }>;
  price_level?: number;
  opening_hours?: {
    open_now: boolean;
  };
}

export interface PlaceDetails extends GooglePlace {
  formatted_address: string;
  formatted_phone_number?: string;
  website?: string;
  reviews?: Array<{
    author_name: string;
    rating: number;
    text: string;
    time: number;
  }>;
}

// Tìm kiếm địa điểm gần vị trí hiện tại
export const searchNearbyPlaces = async (
  latitude: number,
  longitude: number,
  type: string = 'restaurant',
  radius: number = 5000
): Promise<GooglePlace[]> => {
  try {
    if (GOOGLE_PLACES_API_KEY === 'YOUR_GOOGLE_PLACES_API_KEY') {
      // Fallback mock data khi chưa có API key
      return getMockPlaces();
    }

    const response = await axios.get(`${BASE_URL}/nearbysearch/json`, {
      params: {
        location: `${latitude},${longitude}`,
        radius,
        type,
        key: GOOGLE_PLACES_API_KEY,
      },
    });

    return response.data.results || [];
  } catch (error) {
    console.log('Error searching nearby places:', error);
    // Fallback to mock data on error
    return getMockPlaces();
  }
};

// Tìm kiếm địa điểm theo từ khóa
export const searchPlacesByText = async (
  query: string,
  latitude?: number,
  longitude?: number
): Promise<GooglePlace[]> => {
  try {
    if (GOOGLE_PLACES_API_KEY === 'YOUR_GOOGLE_PLACES_API_KEY') {
      // Filter mock data theo query
      return getMockPlaces().filter(place => 
        place.name.toLowerCase().includes(query.toLowerCase()) ||
        place.vicinity.toLowerCase().includes(query.toLowerCase())
      );
    }

    const params: any = {
      query,
      key: GOOGLE_PLACES_API_KEY,
    };

    if (latitude && longitude) {
      params.location = `${latitude},${longitude}`;
      params.radius = 5000;
    }

    const response = await axios.get(`${BASE_URL}/textsearch/json`, {
      params,
    });

    return response.data.results || [];
  } catch (error) {
    console.log('Error searching places by text:', error);
    return getMockPlaces().filter(place => 
      place.name.toLowerCase().includes(query.toLowerCase())
    );
  }
};

// Lấy chi tiết địa điểm
export const getPlaceDetails = async (placeId: string): Promise<PlaceDetails | null> => {
  try {
    if (GOOGLE_PLACES_API_KEY === 'YOUR_GOOGLE_PLACES_API_KEY') {
      const mockPlace = getMockPlaces().find(p => p.place_id === placeId);
      return mockPlace as PlaceDetails || null;
    }

    const response = await axios.get(`${BASE_URL}/details/json`, {
      params: {
        place_id: placeId,
        fields: 'name,rating,formatted_phone_number,formatted_address,website,reviews,photos,geometry',
        key: GOOGLE_PLACES_API_KEY,
      },
    });

    return response.data.result || null;
  } catch (error) {
    console.log('Error getting place details:', error);
    return null;
  }
};

// Tạo URL ảnh từ photo reference
export const getPhotoUrl = (photoReference: string, maxWidth: number = 400): string => {
  if (GOOGLE_PLACES_API_KEY === 'YOUR_GOOGLE_PLACES_API_KEY') {
    return 'https://via.placeholder.com/400x300?text=No+Image';
  }
  
  return `${BASE_URL}/photo?maxwidth=${maxWidth}&photo_reference=${photoReference}&key=${GOOGLE_PLACES_API_KEY}`;
};

// Mock data cho demo
const getMockPlaces = (): GooglePlace[] => {
  return [
    {
      place_id: 'mock_1',
      name: 'Nhà hàng Phố Cổ',
      rating: 4.5,
      user_ratings_total: 120,
      vicinity: 'Quận Hoàn Kiếm, Hà Nội',
      geometry: {
        location: {
          lat: 21.0285,
          lng: 105.8542,
        },
      },
      types: ['restaurant', 'food', 'establishment'],
      price_level: 2,
      opening_hours: {
        open_now: true,
      },
    },
    {
      place_id: 'mock_2',
      name: 'Café The Coffee House',
      rating: 4.2,
      user_ratings_total: 89,
      vicinity: 'Quận Ba Đình, Hà Nội',
      geometry: {
        location: {
          lat: 21.0245,
          lng: 105.8412,
        },
      },
      types: ['cafe', 'food', 'establishment'],
      price_level: 1,
      opening_hours: {
        open_now: true,
      },
    },
    {
      place_id: 'mock_3',
      name: 'Chùa Một Cột',
      rating: 4.0,
      user_ratings_total: 200,
      vicinity: 'Quận Ba Đình, Hà Nội',
      geometry: {
        location: {
          lat: 21.0356,
          lng: 105.8345,
        },
      },
      types: ['tourist_attraction', 'place_of_worship', 'establishment'],
      opening_hours: {
        open_now: true,
      },
    },
    {
      place_id: 'mock_4',
      name: 'Phở Gia Truyền',
      rating: 4.7,
      user_ratings_total: 156,
      vicinity: 'Quận Đống Đa, Hà Nội',
      geometry: {
        location: {
          lat: 21.0167,
          lng: 105.8456,
        },
      },
      types: ['restaurant', 'food', 'establishment'],
      price_level: 1,
      opening_hours: {
        open_now: true,
      },
    },
    {
      place_id: 'mock_5',
      name: 'Lotte Tower',
      rating: 4.3,
      user_ratings_total: 300,
      vicinity: 'Quận Nam Từ Liêm, Hà Nội',
      geometry: {
        location: {
          lat: 21.0130,
          lng: 105.7829,
        },
      },
      types: ['shopping_mall', 'tourist_attraction', 'establishment'],
      opening_hours: {
        open_now: true,
      },
    },
  ];
};
