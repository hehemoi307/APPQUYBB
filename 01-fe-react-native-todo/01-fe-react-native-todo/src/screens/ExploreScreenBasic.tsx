import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  TextInput,
  RefreshControl,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { 
  GooglePlace, 
  searchNearbyPlaces, 
  searchPlacesByText, 
  getPhotoUrl 
} from '../services/googlePlacesApi';

interface FilterOption {
  key: string;
  label: string;
  type: string;
}

const ExploreScreenBasic: React.FC = () => {
  const [places, setPlaces] = useState<GooglePlace[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('restaurant');
  const [location, setLocation] = useState<Location.LocationObject | null>(null);

  const filters: FilterOption[] = [
    { key: 'restaurant', label: 'Nhà hàng', type: 'restaurant' },
    { key: 'tourist_attraction', label: 'Điểm tham quan', type: 'tourist_attraction' },
    { key: 'cafe', label: 'Quán cà phê', type: 'cafe' },
    { key: 'shopping_mall', label: 'Trung tâm mua sắm', type: 'shopping_mall' },
    { key: 'hospital', label: 'Bệnh viện', type: 'hospital' },
  ];

  useEffect(() => {
    initializeLocation();
  }, []);

  useEffect(() => {
    if (location) {
      loadPlaces();
    }
  }, [location, selectedFilter]);

  const initializeLocation = async () => {
    try {
      setLoading(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          'Quyền truy cập vị trí',
          'App cần quyền truy cập vị trí để tìm địa điểm gần bạn. Sử dụng dữ liệu mẫu thay thế.',
          [{ text: 'OK' }]
        );
        // Load mock data without location
        loadPlaces();
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({});
      setLocation(currentLocation);
    } catch (error) {
      console.log('Error getting location:', error);
      Alert.alert('Lỗi', 'Không thể lấy vị trí hiện tại. Sử dụng dữ liệu mẫu.');
      loadPlaces();
    } finally {
      setLoading(false);
    }
  };

  const loadPlaces = async () => {
    try {
      setLoading(true);
      let results: GooglePlace[] = [];

      if (searchQuery.trim()) {
        // Tìm kiếm theo từ khóa
        results = await searchPlacesByText(
          searchQuery,
          location?.coords.latitude,
          location?.coords.longitude
        );
      } else if (location) {
        // Tìm kiếm gần vị trí hiện tại
        results = await searchNearbyPlaces(
          location.coords.latitude,
          location.coords.longitude,
          selectedFilter,
          5000
        );
      } else {
        // Fallback: load mock data
        results = await searchNearbyPlaces(21.0285, 105.8542, selectedFilter);
      }

      setPlaces(results);
    } catch (error) {
      console.log('Error loading places:', error);
      Alert.alert('Lỗi', 'Không thể tải danh sách địa điểm');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadPlaces();
    setRefreshing(false);
  };

  const handleSearch = async () => {
    if (searchQuery.trim()) {
      await loadPlaces();
    }
  };

  const openDirections = (place: GooglePlace) => {
    const { lat, lng } = place.geometry.location;
    const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&destination_place_id=${place.place_id}`;
    
    Linking.canOpenURL(url).then((supported) => {
      if (supported) {
        Linking.openURL(url);
      } else {
        Alert.alert('Lỗi', 'Không thể mở Google Maps');
      }
    });
  };

  const renderPlaceItem = ({ item }: { item: GooglePlace }) => (
    <View style={styles.placeCard}>
      <View style={styles.placeHeader}>
        <Text style={styles.placeName}>{item.name}</Text>
        {item.rating && (
          <View style={styles.ratingContainer}>
            <Ionicons name="star" size={16} color="#FFD700" />
            <Text style={styles.rating}>{item.rating.toFixed(1)}</Text>
            {item.user_ratings_total && (
              <Text style={styles.reviewCount}>({item.user_ratings_total})</Text>
            )}
          </View>
        )}
      </View>
      
      <Text style={styles.placeAddress}>{item.vicinity}</Text>
      
      <View style={styles.placeInfo}>
        {item.price_level && (
          <View style={styles.priceLevel}>
            <Text style={styles.priceLevelText}>
              {'$'.repeat(item.price_level)}
            </Text>
          </View>
        )}
        
        {item.opening_hours?.open_now !== undefined && (
          <View style={[
            styles.statusBadge,
            { backgroundColor: item.opening_hours.open_now ? '#4CAF50' : '#F44336' }
          ]}>
            <Text style={styles.statusText}>
              {item.opening_hours.open_now ? 'Đang mở' : 'Đã đóng'}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.placeActions}>
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => openDirections(item)}
        >
          <Ionicons name="navigate" size={20} color="#2196F3" />
          <Text style={styles.actionText}>Chỉ đường</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderFilterItem = ({ item }: { item: FilterOption }) => (
    <TouchableOpacity
      style={[
        styles.filterChip,
        selectedFilter === item.type && styles.filterChipSelected
      ]}
      onPress={() => setSelectedFilter(item.type)}
    >
      <Text style={[
        styles.filterText,
        selectedFilter === item.type && styles.filterTextSelected
      ]}>
        {item.label}
      </Text>
    </TouchableOpacity>
  );

  if (loading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
        <Text style={styles.loadingText}>Đang tải địa điểm...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color="#999" />
          <TextInput
            style={styles.searchInput}
            placeholder="Tìm kiếm địa điểm..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
          />
          {searchQuery ? (
            <TouchableOpacity 
              onPress={() => {
                setSearchQuery('');
                loadPlaces();
              }}
            >
              <Ionicons name="close-circle" size={20} color="#999" />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {/* Filters */}
      <View style={styles.filtersContainer}>
        <FlatList
          horizontal
          data={filters}
          renderItem={renderFilterItem}
          keyExtractor={(item) => item.key}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersList}
        />
      </View>

      {/* Places List */}
      <FlatList
        data={places}
        renderItem={renderPlaceItem}
        keyExtractor={(item) => item.place_id}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#2196F3']}
          />
        }
        contentContainerStyle={styles.placesList}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="location-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>
              {searchQuery ? 'Không tìm thấy địa điểm nào' : 'Không có địa điểm nào'}
            </Text>
            <Text style={styles.emptySubtext}>
              {searchQuery ? 'Thử tìm kiếm với từ khóa khác' : 'Kéo xuống để tải lại'}
            </Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  actionButton: {
    alignItems: 'center',
    backgroundColor: '#E3F2FD',
    borderRadius: 6,
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  actionText: {
    color: '#2196F3',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 4,
  },
  container: {
    backgroundColor: '#f5f5f5',
    flex: 1,
  },
  emptyContainer: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    paddingVertical: 64,
  },
  emptySubtext: {
    color: '#ccc',
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  emptyText: {
    color: '#999',
    fontSize: 18,
    fontWeight: '500',
    marginTop: 16,
    textAlign: 'center',
  },
  filterChip: {
    backgroundColor: '#f0f0f0',
    borderRadius: 20,
    marginRight: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  filterChipSelected: {
    backgroundColor: '#2196F3',
  },
  filterText: {
    color: '#666',
    fontSize: 14,
  },
  filterTextSelected: {
    color: '#fff',
    fontWeight: '500',
  },
  filtersContainer: {
    backgroundColor: '#fff',
    paddingBottom: 16,
  },
  filtersList: {
    paddingHorizontal: 16,
  },
  loadingContainer: {
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    flex: 1,
    justifyContent: 'center',
  },
  loadingText: {
    color: '#666',
    fontSize: 16,
    marginTop: 10,
  },
  placeActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  placeAddress: {
    color: '#666',
    fontSize: 14,
    marginBottom: 12,
  },
  placeCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    elevation: 3,
    marginBottom: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  placeHeader: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  placeInfo: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: 12,
  },
  placeName: {
    color: '#333',
    flex: 1,
    fontSize: 18,
    fontWeight: 'bold',
    marginRight: 8,
  },
  placesList: {
    padding: 16,
  },
  priceLevel: {
    marginRight: 12,
  },
  priceLevelText: {
    color: '#4CAF50',
    fontSize: 14,
    fontWeight: 'bold',
  },
  rating: {
    color: '#333',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 4,
  },
  ratingContainer: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  reviewCount: {
    color: '#666',
    fontSize: 12,
    marginLeft: 4,
  },
  searchBar: {
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  searchContainer: {
    backgroundColor: '#fff',
    padding: 16,
  },
  searchInput: {
    color: '#333',
    flex: 1,
    fontSize: 16,
    marginLeft: 8,
  },
  statusBadge: {
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
});

export default ExploreScreenBasic;
