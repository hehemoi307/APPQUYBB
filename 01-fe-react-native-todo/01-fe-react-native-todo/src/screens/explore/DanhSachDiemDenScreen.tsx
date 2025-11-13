import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  FlatList,
  Image,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
// import MapView, { Marker } from 'expo-maps';

import { ExploreStackParamList, GooglePlace, SearchFilter, SEARCH_CATEGORIES } from '../../types';
import { GooglePlacesService } from '../../services/googlePlacesService';
import { FavoritePlacesService } from '../../services/favoritePlacesService';
import { useLocation } from '../../hooks/useLocation';
import { COLORS } from '../../utils/constants';

type Props = {
  navigation: StackNavigationProp<ExploreStackParamList, 'DanhSachDiemDen'>;
  route: RouteProp<ExploreStackParamList, 'DanhSachDiemDen'>;
};

const DanhSachDiemDenScreen: React.FC<Props> = ({ navigation, route }) => {
  const { location, loading: locationLoading, requestPermission } = useLocation();
  
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [places, setPlaces] = useState<GooglePlace[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [filter, setFilter] = useState<SearchFilter>({
    category: '',
    minRating: 4.0,
    radius: 5000,
    sortBy: 'rating'
  });

  useEffect(() => {
    if (route.params?.category) {
      setSelectedCategory(route.params.category);
      setFilter(prev => ({ ...prev, category: route.params.category! }));
    }
  }, [route.params]);

  useEffect(() => {
    if (location && selectedCategory) {
      searchPlaces();
    }
  }, [location, selectedCategory]);

  const searchPlaces = async () => {
    if (!location) {
      Alert.alert('Cần vị trí', 'Vui lòng cho phép truy cập vị trí để tìm kiếm địa điểm gần bạn', [
        { text: 'Cấp quyền', onPress: requestPermission }
      ]);
      return;
    }

    try {
      setLoading(true);
      let result;

      if (searchText.trim()) {
        result = await GooglePlacesService.searchByText(searchText, location, filter);
      } else if (selectedCategory) {
        const categoryConfig = SEARCH_CATEGORIES.find(cat => cat.id === selectedCategory);
        if (categoryConfig) {
          result = await GooglePlacesService.searchNearby(location, {
            ...filter,
            category: categoryConfig.googleTypes[0]
          });
        } else {
          result = { places: [], status: 'OK' };
        }
      } else {
        // Tìm kiếm địa điểm nổi bật gần đây
        const highRatedPlaces = await GooglePlacesService.searchHighRatedPlaces(location, 'tourist_attraction');
        result = { places: highRatedPlaces, status: 'OK' };
      }

      setPlaces(result.places);
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể tìm kiếm địa điểm. Vui lòng thử lại.');
      console.error('Search error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    searchPlaces();
  };

  const toggleFavorite = async (place: GooglePlace) => {
    try {
      const isFav = await FavoritePlacesService.isFavorite(place.place_id);
      if (isFav) {
        Alert.alert('Thông báo', 'Địa điểm này đã có trong danh sách yêu thích');
      } else {
        await FavoritePlacesService.addFavorite(place);
        Alert.alert('Thành công', 'Đã thêm vào danh sách yêu thích');
      }
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể thêm vào yêu thích');
    }
  };

  const renderCategoryFilter = () => (
    <ScrollView 
      horizontal 
      showsHorizontalScrollIndicator={false} 
      style={styles.categoryContainer}
      contentContainerStyle={styles.categoryContent}
    >
      <TouchableOpacity
        style={[styles.categoryItem, !selectedCategory && styles.categoryItemActive]}
        onPress={() => {
          setSelectedCategory('');
          setFilter(prev => ({ ...prev, category: '' }));
        }}
      >
        <Ionicons name="apps" size={20} color={!selectedCategory ? '#fff' : COLORS.primary} />
        <Text style={[styles.categoryText, !selectedCategory && styles.categoryTextActive]}>
          Tất cả
        </Text>
      </TouchableOpacity>
      
      {SEARCH_CATEGORIES.map((category) => (
        <TouchableOpacity
          key={category.id}
          style={[
            styles.categoryItem,
            selectedCategory === category.id && styles.categoryItemActive
          ]}
          onPress={() => {
            setSelectedCategory(category.id);
            setFilter(prev => ({ ...prev, category: category.id }));
          }}
        >
          <Ionicons 
            name={category.icon as any} 
            size={20} 
            color={selectedCategory === category.id ? '#fff' : COLORS.primary} 
          />
          <Text style={[
            styles.categoryText,
            selectedCategory === category.id && styles.categoryTextActive
          ]}>
            {category.name}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  const renderPlaceItem = ({ item }: { item: GooglePlace }) => (
    <TouchableOpacity
      style={styles.placeItem}
      onPress={() => navigation.navigate('ChiTietDiemDen', { attractionId: item.place_id })}
    >
      {item.photos && item.photos.length > 0 && (
        <Image
          source={{ 
            uri: GooglePlacesService.getPhotoUrl(item.photos[0].photo_reference, 300) 
          }}
          style={styles.placeImage}
        />
      )}
      
      <View style={styles.placeInfo}>
        <Text style={styles.placeName} numberOfLines={2}>{item.name}</Text>
        <Text style={styles.placeAddress} numberOfLines={1}>{item.formatted_address}</Text>
        
        <View style={styles.placeDetails}>
          {item.rating && (
            <View style={styles.ratingContainer}>
              <Ionicons name="star" size={16} color="#FFD700" />
              <Text style={styles.rating}>{item.rating.toFixed(1)}</Text>
              {item.user_ratings_total && (
                <Text style={styles.reviewCount}>({item.user_ratings_total})</Text>
              )}
            </View>
          )}
          
          {item.price_level !== undefined && (
            <Text style={styles.priceLevel}>
              {'$'.repeat(item.price_level + 1)}
            </Text>
          )}
        </View>
      </View>

      <TouchableOpacity
        style={styles.favoriteButton}
        onPress={() => toggleFavorite(item)}
      >
        <Ionicons name="heart-outline" size={24} color={COLORS.primary} />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const renderMapView = () => {
    return (
      <View style={styles.mapContainer}>
        <View style={styles.mapPlaceholder}>
          <Ionicons name="map-outline" size={64} color={COLORS.textSecondary} />
          <Text style={styles.mapPlaceholderText}>Bản đồ</Text>
          <Text style={styles.mapSubtext}>Tính năng đang phát triển</Text>
        </View>
      </View>
    );
  };

  if (locationLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Đang lấy vị trí...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color={COLORS.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Tìm kiếm địa điểm..."
            value={searchText}
            onChangeText={setSearchText}
            onSubmitEditing={searchPlaces}
          />
          <TouchableOpacity onPress={searchPlaces}>
            <Ionicons name="send" size={20} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        <View style={styles.viewToggle}>
          <TouchableOpacity
            style={[styles.toggleButton, viewMode === 'list' && styles.toggleButtonActive]}
            onPress={() => setViewMode('list')}
          >
            <Ionicons name="list" size={20} color={viewMode === 'list' ? '#fff' : COLORS.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleButton, viewMode === 'map' && styles.toggleButtonActive]}
            onPress={() => setViewMode('map')}
          >
            <Ionicons name="map" size={20} color={viewMode === 'map' ? '#fff' : COLORS.primary} />
          </TouchableOpacity>
        </View>
      </View>

      {renderCategoryFilter()}

      {viewMode === 'list' ? (
        <FlatList
          data={places}
          renderItem={renderPlaceItem}
          keyExtractor={(item) => item.place_id}
          style={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              {loading ? (
                <ActivityIndicator size="large" color={COLORS.primary} />
              ) : (
                <>
                  <Ionicons name="location-outline" size={64} color={COLORS.textSecondary} />
                  <Text style={styles.emptyText}>
                    {location ? 'Không tìm thấy địa điểm nào' : 'Cần quyền truy cập vị trí'}
                  </Text>
                  {!location && (
                    <TouchableOpacity style={styles.permissionButton} onPress={requestPermission}>
                      <Text style={styles.permissionButtonText}>Cấp quyền vị trí</Text>
                    </TouchableOpacity>
                  )}
                </>
              )}
            </View>
          }
        />
      ) : (
        renderMapView()
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  categoryContainer: {
    backgroundColor: '#fff',
    borderBottomColor: '#e0e0e0',
    borderBottomWidth: 1,
  },
  categoryContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  categoryItem: {
    alignItems: 'center',
    backgroundColor: '#fff',
    borderColor: COLORS.primary,
    borderRadius: 20,
    borderWidth: 1,
    flexDirection: 'row',
    marginRight: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  categoryItemActive: {
    backgroundColor: COLORS.primary,
  },
  categoryText: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 6,
  },
  categoryTextActive: {
    color: '#fff',
  },
  container: {
    backgroundColor: '#f5f5f5',
    flex: 1,
  },
  emptyContainer: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: 16,
    marginTop: 16,
    textAlign: 'center',
  },
  favoriteButton: {
    justifyContent: 'center',
    padding: 12,
  },
  header: {
    alignItems: 'center',
    backgroundColor: '#fff',
    borderBottomColor: '#e0e0e0',
    borderBottomWidth: 1,
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  list: {
    flex: 1,
  },
  loadingContainer: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  loadingText: {
    color: COLORS.textSecondary,
    fontSize: 16,
    marginTop: 12,
  },
  map: {
    flex: 1,
  },
  mapContainer: {
    flex: 1,
  },
  mapPlaceholder: {
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    flex: 1,
    justifyContent: 'center',
  },
  mapPlaceholderText: {
    color: COLORS.textPrimary,
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 12,
  },
  mapSubtext: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginTop: 4,
  },
  markerContainer: {
    borderColor: '#fff',
    borderRadius: 20,
    borderWidth: 2,
    padding: 4,
  },
  permissionButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    marginTop: 16,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  permissionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  placeAddress: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginBottom: 8,
  },
  placeDetails: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  placeImage: {
    height: 100,
    width: 100,
  },
  placeInfo: {
    flex: 1,
    padding: 12,
  },
  placeItem: {
    backgroundColor: '#fff',
    borderRadius: 12,
    elevation: 2,
    flexDirection: 'row',
    marginHorizontal: 16,
    marginVertical: 6,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  placeName: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  priceLevel: {
    color: COLORS.success,
    fontSize: 14,
    fontWeight: 'bold',
  },
  rating: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  ratingContainer: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  reviewCount: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginLeft: 4,
  },
  searchContainer: {
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    flex: 1,
    flexDirection: 'row',
    marginRight: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    marginHorizontal: 8,
  },
  toggleButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  toggleButtonActive: {
    backgroundColor: COLORS.primary,
  },
  viewToggle: {
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    flexDirection: 'row',
    overflow: 'hidden',
  },
});

export default DanhSachDiemDenScreen;