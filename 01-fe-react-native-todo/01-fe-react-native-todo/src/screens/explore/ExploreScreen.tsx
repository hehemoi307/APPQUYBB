import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  Image,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';

import { COLORS } from '../../utils/constants';

interface Place {
  place_id: string;
  name: string;
  vicinity: string;
  rating: number;
  user_ratings_total: number;
  geometry: {
    location: {
      lat: number;
      lng: number;
    };
  };
  photos?: Array<{
    photo_reference: string;
  }>;
  types: string[];
}

const ExploreScreen: React.FC = ({ navigation }: any) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [places, setPlaces] = useState<Place[]>([]);
  const [loading, setLoading] = useState(false);
  const [location, setLocation] = useState<any>(null);
  const [region, setRegion] = useState({
    latitude: 10.762622,
    longitude: 106.660172,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  });
  const [showMap, setShowMap] = useState(false);

  useEffect(() => {
    getCurrentLocation();
  }, []);

  const getCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Lỗi', 'Cần cấp quyền truy cập vị trí');
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({});
      setLocation(currentLocation);
      setRegion({
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      });
    } catch (error) {
      console.log('Location error:', error);
    }
  };

  const searchPlaces = async () => {
    if (!searchQuery.trim()) {
      Alert.alert('Thông báo', 'Vui lòng nhập từ khóa tìm kiếm');
      return;
    }

    setLoading(true);
    try {
      // Simulate Google Places API call với dữ liệu mẫu
      const mockPlaces: Place[] = [
        {
          place_id: '1',
          name: 'Chợ Bến Thành',
          vicinity: 'Quận 1, TP.HCM',
          rating: 4.2,
          user_ratings_total: 15420,
          geometry: {
            location: {
              lat: 10.772461,
              lng: 106.698055
            }
          },
          types: ['tourist_attraction', 'point_of_interest']
        },
        {
          place_id: '2',
          name: 'Nhà thờ Đức Bà Sài Gòn',
          vicinity: 'Quận 1, TP.HCM',
          rating: 4.5,
          user_ratings_total: 8934,
          geometry: {
            location: {
              lat: 10.779738,
              lng: 106.699256
            }
          },
          types: ['church', 'tourist_attraction']
        },
        {
          place_id: '3',
          name: 'Dinh Độc Lập',
          vicinity: 'Quận 1, TP.HCM',
          rating: 4.3,
          user_ratings_total: 12567,
          geometry: {
            location: {
              lat: 10.777229,
              lng: 106.695459
            }
          },
          types: ['museum', 'tourist_attraction']
        },
        {
          place_id: '4',
          name: 'Phố đi bộ Nguyễn Huệ',
          vicinity: 'Quận 1, TP.HCM',
          rating: 4.1,
          user_ratings_total: 6789,
          geometry: {
            location: {
              lat: 10.774362,
              lng: 106.701446
            }
          },
          types: ['tourist_attraction', 'point_of_interest']
        },
        {
          place_id: '5',
          name: 'Bảo tàng Chứng tích Chiến tranh',
          vicinity: 'Quận 3, TP.HCM',
          rating: 4.4,
          user_ratings_total: 9876,
          geometry: {
            location: {
              lat: 10.779594,
              lng: 106.692317
            }
          },
          types: ['museum', 'tourist_attraction']
        }
      ];

      // Filter places based on search query
      const filtered = mockPlaces.filter(place => 
        place.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        place.vicinity.toLowerCase().includes(searchQuery.toLowerCase()) ||
        place.types.some(type => type.toLowerCase().includes(searchQuery.toLowerCase()))
      );

      setPlaces(filtered);
      
      if (filtered.length === 0) {
        Alert.alert('Thông báo', 'Không tìm thấy địa điểm nào');
      }
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể tìm kiếm địa điểm');
    } finally {
      setLoading(false);
    }
  };

  const renderPlace = ({ item }: { item: Place }) => (
    <TouchableOpacity
      style={styles.placeItem}
      onPress={() => {
        // Navigate to place detail
        Alert.alert('Thông tin', `Chi tiết về ${item.name}`);
      }}
    >
      <View style={styles.placeImageContainer}>
        <Ionicons name="location" size={40} color={COLORS.primary} />
      </View>
      
      <View style={styles.placeInfo}>
        <Text style={styles.placeName}>{item.name}</Text>
        <Text style={styles.placeAddress}>{item.vicinity}</Text>
        
        <View style={styles.ratingContainer}>
          <View style={styles.rating}>
            <Ionicons name="star" size={16} color="#FFD700" />
            <Text style={styles.ratingText}>{item.rating}</Text>
            <Text style={styles.reviewCount}>({item.user_ratings_total})</Text>
          </View>
          
          <TouchableOpacity
            style={styles.mapButton}
            onPress={() => {
              setRegion({
                latitude: item.geometry.location.lat,
                longitude: item.geometry.location.lng,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
              });
              setShowMap(true);
            }}
          >
            <Ionicons name="map" size={16} color={COLORS.primary} />
            <Text style={styles.mapButtonText}>Xem bản đồ</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {!showMap ? (
        <>
          {/* Search Section */}
          <View style={styles.searchContainer}>
            <View style={styles.searchInputContainer}>
              <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
              <TextInput
                style={styles.searchInput}
                placeholder="Tìm kiếm địa điểm..."
                value={searchQuery}
                onChangeText={setSearchQuery}
                onSubmitEditing={searchPlaces}
              />
            </View>
            
            <TouchableOpacity
              style={styles.searchButton}
              onPress={searchPlaces}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Ionicons name="search" size={20} color="#fff" />
              )}
            </TouchableOpacity>
          </View>

          {/* Quick Actions */}
          <View style={styles.quickActions}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => setShowMap(true)}
            >
              <Ionicons name="map-outline" size={24} color={COLORS.primary} />
              <Text style={styles.actionText}>Bản đồ</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.actionButton}
              onPress={getCurrentLocation}
            >
              <Ionicons name="locate-outline" size={24} color={COLORS.primary} />
              <Text style={styles.actionText}>Vị trí</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => {
                setSearchQuery('restaurant');
                searchPlaces();
              }}
            >
              <Ionicons name="restaurant-outline" size={24} color={COLORS.primary} />
              <Text style={styles.actionText}>Nhà hàng</Text>
            </TouchableOpacity>
          </View>

          {/* Places List */}
          <FlatList
            data={places}
            keyExtractor={(item) => item.place_id}
            renderItem={renderPlace}
            style={styles.placesList}
            showsVerticalScrollIndicator={false}
          />
        </>
      ) : (
        <View style={styles.mapContainer}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => setShowMap(false)}
          >
            <Ionicons name="arrow-back" size={24} color="#fff" />
            <Text style={styles.backButtonText}>Quay lại</Text>
          </TouchableOpacity>
          
          <MapView
            provider={PROVIDER_GOOGLE}
            style={styles.map}
            region={region}
            onRegionChangeComplete={setRegion}
          >
            {places.map((place) => (
              <Marker
                key={place.place_id}
                coordinate={{
                  latitude: place.geometry.location.lat,
                  longitude: place.geometry.location.lng,
                }}
                title={place.name}
                description={`${place.vicinity} - ⭐ ${place.rating}`}
              />
            ))}
            
            {location && (
              <Marker
                coordinate={{
                  latitude: location.coords.latitude,
                  longitude: location.coords.longitude,
                }}
                title="Vị trí của bạn"
                pinColor="blue"
              />
            )}
          </MapView>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  actionButton: {
    alignItems: 'center',
  },
  actionText: {
    color: '#333',
    fontSize: 12,
    marginTop: 5,
  },
  backButton: {
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderRadius: 25,
    flexDirection: 'row',
    left: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    position: 'absolute',
    top: 50,
    zIndex: 1,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 14,
    marginLeft: 5,
  },
  container: {
    backgroundColor: '#f5f5f5',
    flex: 1,
  },
  map: {
    flex: 1,
  },
  mapButton: {
    alignItems: 'center',
    backgroundColor: COLORS.primary + '20',
    borderRadius: 12,
    flexDirection: 'row',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  mapButtonText: {
    color: COLORS.primary,
    fontSize: 12,
    marginLeft: 4,
  },
  mapContainer: {
    flex: 1,
  },
  placeAddress: {
    color: '#666',
    fontSize: 14,
    marginBottom: 8,
  },
  placeImageContainer: {
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 30,
    height: 60,
    justifyContent: 'center',
    marginRight: 12,
    width: 60,
  },
  placeInfo: {
    flex: 1,
  },
  placeItem: {
    backgroundColor: '#fff',
    borderRadius: 12,
    elevation: 3,
    flexDirection: 'row',
    marginHorizontal: 16,
    marginVertical: 8,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  placeName: {
    color: '#333',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  placesList: {
    flex: 1,
  },
  quickActions: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 10,
    paddingVertical: 15,
  },
  rating: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  ratingContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  ratingText: {
    color: '#333',
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  reviewCount: {
    color: '#666',
    fontSize: 12,
    marginLeft: 4,
  },
  searchButton: {
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: 25,
    height: 50,
    justifyContent: 'center',
    width: 50,
  },
  searchContainer: {
    alignItems: 'center',
    backgroundColor: '#fff',
    flexDirection: 'row',
    padding: 16,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    height: 40,
  },
  searchInputContainer: {
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 25,
    flex: 1,
    flexDirection: 'row',
    marginRight: 10,
    paddingHorizontal: 15,
  },
});

export default ExploreScreen;