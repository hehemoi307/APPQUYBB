import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Linking,
  Dimensions,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
// import MapView, { Marker } from 'react-native-maps';

import { ExploreStackParamList, GooglePlace, FavoritePlace, Trip } from '../../types';
import { GooglePlacesService } from '../../services/googlePlacesService';
import { FavoritePlacesService } from '../../services/favoritePlacesService';
import { scheduleService } from '../../services/scheduleService';
import { loadTrips } from '../../services/storageService';
import { COLORS } from '../../utils/constants';

const { width } = Dimensions.get('window');

type Props = {
  navigation: StackNavigationProp<ExploreStackParamList, 'ChiTietDiemDen'>;
  route: RouteProp<ExploreStackParamList, 'ChiTietDiemDen'>;
};

const ChiTietDiemDenScreen: React.FC<Props> = ({ navigation, route }) => {
  const { attractionId } = route.params;
  
  const [place, setPlace] = useState<GooglePlace | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [showAddToScheduleModal, setShowAddToScheduleModal] = useState(false);
  const [trips, setTrips] = useState<Trip[]>([]);

  useEffect(() => {
    loadPlaceDetails();
    checkFavoriteStatus();
    loadTripsData();
  }, [attractionId]);

  const loadTripsData = async () => {
    try {
      const tripsData = await loadTrips();
      // Chỉ lấy các chuyến đi đang diễn ra hoặc sắp diễn ra
      const activeTrips = tripsData.filter(trip => 
        trip.status === 'planning' || trip.status === 'ongoing'
      );
      setTrips(activeTrips);
    } catch (error) {
      console.error('Error loading trips:', error);
    }
  };

  const loadPlaceDetails = async () => {
    try {
      setLoading(true);
      const placeData = await GooglePlacesService.getPlaceDetails(attractionId);
      if (placeData) {
        setPlace(placeData);
        navigation.setOptions({ title: placeData.name });
      } else {
        Alert.alert('Lỗi', 'Không thể tải thông tin địa điểm');
        navigation.goBack();
      }
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể tải thông tin địa điểm');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const checkFavoriteStatus = async () => {
    const favoriteStatus = await FavoritePlacesService.isFavorite(attractionId);
    setIsFavorite(favoriteStatus);
  };

  const toggleFavorite = async () => {
    if (!place) return;

    try {
      if (isFavorite) {
        const favorites = await FavoritePlacesService.getFavorites();
        const favorite = favorites.find(fav => fav.placeId === attractionId);
        if (favorite) {
          await FavoritePlacesService.removeFavorite(favorite.id);
          setIsFavorite(false);
          Alert.alert('Thành công', 'Đã xóa khỏi danh sách yêu thích');
        }
      } else {
        await FavoritePlacesService.addFavorite(place);
        setIsFavorite(true);
        Alert.alert('Thành công', 'Đã thêm vào danh sách yêu thích');
      }
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể cập nhật danh sách yêu thích');
    }
  };

  const openInMaps = () => {
    if (!place) return;
    
    const { lat, lng } = place.geometry.location;
    const url = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
    Linking.openURL(url);
  };

  const callPlace = () => {
    if (!place?.formatted_phone_number) return;
    
    const phoneNumber = place.formatted_phone_number.replace(/[^0-9+]/g, '');
    Linking.openURL(`tel:${phoneNumber}`);
  };

  const visitWebsite = () => {
    if (!place?.website) return;
    Linking.openURL(place.website);
  };

  const handleAddToSchedule = () => {
    if (trips.length === 0) {
      Alert.alert(
        'Không có chuyến đi',
        'Bạn cần tạo chuyến đi trước khi thêm vào lịch trình',
        [
          { text: 'Hủy', style: 'cancel' },
          { text: 'Tạo chuyến đi', onPress: () => {
            // Navigate to create trip
            navigation.navigate('DanhSachDiemDen' as any);
          }}
        ]
      );
      return;
    }
    
    setShowAddToScheduleModal(true);
  };

  const addToSchedule = async (trip: Trip) => {
    if (!place) return;
    
    try {
      // Tạo lịch trình từ địa điểm
      const now = new Date();
      const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
      
      // Set default time: 9:00 AM tomorrow
      const startTime = new Date(tomorrow);
      startTime.setHours(9, 0, 0, 0);
      
      const scheduleData = {
        tripId: trip.id,
        title: place.name,
        description: `Tham quan ${place.name}\nĐánh giá: ${place.rating || 'N/A'}/5${place.price_level ? `\nGiá: ${'$'.repeat(place.price_level)}` : ''}`,
        startTime,
        endTime: new Date(startTime.getTime() + 2 * 60 * 60 * 1000), // +2 hours
        location: place.formatted_address || '',
        attractionId: place.place_id,
        type: getScheduleTypeFromPlace(place) as any,
        notes: `Được thêm từ tính năng khám phá\nĐánh giá: ${place.rating || 'N/A'}/5 (${place.user_ratings_total || 0} đánh giá)`,
      };

      await scheduleService.addSchedule(scheduleData);
      
      setShowAddToScheduleModal(false);
      Alert.alert(
        'Thành công',
        `Đã thêm "${place.name}" vào lịch trình chuyến đi "${trip.title}"`,
        [
          { text: 'OK' },
          { text: 'Xem lịch trình', onPress: () => {
            // Navigate to schedule (will require navigation prop modification)
          }}
        ]
      );
    } catch (error) {
      console.error('Error adding to schedule:', error);
      Alert.alert('Lỗi', 'Không thể thêm vào lịch trình. Vui lòng thử lại.');
    }
  };

  // Helper function to determine schedule type from Google Place
  const getScheduleTypeFromPlace = (place: GooglePlace): 'attraction' | 'restaurant' | 'hotel' | 'other' => {
    const types = place.types || [];
    
    if (types.includes('lodging')) return 'hotel';
    if (types.includes('restaurant') || types.includes('food') || types.includes('meal_takeaway')) return 'restaurant';
    if (types.includes('tourist_attraction') || types.includes('museum') || types.includes('amusement_park')) return 'attraction';
    
    return 'other';
  };

  const renderImageGallery = () => {
    if (!place?.photos || place.photos.length === 0) {
      return (
        <View style={styles.noImageContainer}>
          <Ionicons name="image-outline" size={64} color={COLORS.textSecondary} />
          <Text style={styles.noImageText}>Không có hình ảnh</Text>
        </View>
      );
    }

    return (
      <View style={styles.imageContainer}>
        <ScrollView 
          horizontal 
          pagingEnabled 
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={(event) => {
            const index = Math.round(event.nativeEvent.contentOffset.x / width);
            setSelectedImageIndex(index);
          }}
        >
          {place.photos.map((photo, index) => (
            <Image
              key={index}
              source={{ uri: GooglePlacesService.getPhotoUrl(photo.photo_reference, 800) }}
              style={styles.placeImage}
            />
          ))}
        </ScrollView>
        
        <View style={styles.imageIndicator}>
          {place.photos.map((_, index) => (
            <View
              key={index}
              style={[
                styles.indicator,
                selectedImageIndex === index && styles.activeIndicator
              ]}
            />
          ))}
        </View>

        <TouchableOpacity style={styles.favoriteButtonOverlay} onPress={toggleFavorite}>
          <Ionicons 
            name={isFavorite ? "heart" : "heart-outline"} 
            size={28} 
            color={isFavorite ? "#FF4444" : "#fff"} 
          />
        </TouchableOpacity>
      </View>
    );
  };

  const renderBasicInfo = () => (
    <View style={styles.basicInfo}>
      <Text style={styles.placeName}>{place?.name}</Text>
      <Text style={styles.placeAddress}>{place?.formatted_address}</Text>
      
      <View style={styles.ratingRow}>
        {place?.rating && (
          <View style={styles.ratingContainer}>
            <Ionicons name="star" size={20} color="#FFD700" />
            <Text style={styles.ratingText}>{place.rating.toFixed(1)}</Text>
            {place.user_ratings_total && (
              <Text style={styles.reviewCount}>({place.user_ratings_total} đánh giá)</Text>
            )}
          </View>
        )}
        
        {place?.price_level !== undefined && (
          <View style={styles.priceContainer}>
            <Text style={styles.priceLevel}>
              {'$'.repeat(place.price_level + 1)}
            </Text>
            <Text style={styles.priceLevelText}>Mức giá</Text>
          </View>
        )}
      </View>

      {place?.opening_hours?.open_now !== undefined && (
        <View style={styles.statusContainer}>
          <Ionicons 
            name={place.opening_hours.open_now ? "checkmark-circle" : "close-circle"} 
            size={20} 
            color={place.opening_hours.open_now ? COLORS.success : COLORS.error} 
          />
          <Text style={[
            styles.statusText,
            { color: place.opening_hours.open_now ? COLORS.success : COLORS.error }
          ]}>
            {place.opening_hours.open_now ? 'Đang mở cửa' : 'Đã đóng cửa'}
          </Text>
        </View>
      )}
    </View>
  );

  const renderActionButtons = () => (
    <View style={styles.actionButtons}>
      <TouchableOpacity style={styles.actionButton} onPress={openInMaps}>
        <Ionicons name="map" size={24} color={COLORS.primary} />
        <Text style={styles.actionButtonText}>Chỉ đường</Text>
      </TouchableOpacity>

      {place?.formatted_phone_number && (
        <TouchableOpacity style={styles.actionButton} onPress={callPlace}>
          <Ionicons name="call" size={24} color={COLORS.primary} />
          <Text style={styles.actionButtonText}>Gọi điện</Text>
        </TouchableOpacity>
      )}

      {place?.website && (
        <TouchableOpacity style={styles.actionButton} onPress={visitWebsite}>
          <Ionicons name="globe" size={24} color={COLORS.primary} />
          <Text style={styles.actionButtonText}>Website</Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity style={styles.actionButton} onPress={toggleFavorite}>
        <Ionicons 
          name={isFavorite ? "heart" : "heart-outline"} 
          size={24} 
          color={isFavorite ? "#FF4444" : COLORS.primary} 
        />
        <Text style={styles.actionButtonText}>
          {isFavorite ? 'Đã lưu' : 'Lưu'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.actionButton} onPress={handleAddToSchedule}>
        <Ionicons name="calendar-outline" size={24} color={COLORS.success} />
        <Text style={[styles.actionButtonText, { color: COLORS.success }]}>
          Lịch trình
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderMap = () => {
    if (!place) return null;

    return (
      <View style={styles.mapSection}>
        <Text style={styles.sectionTitle}>Vị trí</Text>
        <View style={styles.mapPlaceholder}>
          <Ionicons name="map-outline" size={48} color={COLORS.textSecondary} />
          <Text style={styles.mapPlaceholderText}>
            Vị trí: {place.geometry.location.lat.toFixed(6)}, {place.geometry.location.lng.toFixed(6)}
          </Text>
        </View>
        <TouchableOpacity style={styles.fullMapButton} onPress={openInMaps}>
          <Text style={styles.fullMapText}>Xem bản đồ đầy đủ</Text>
        </TouchableOpacity>
      </View>
    );
  };

  const renderOpeningHours = () => {
    if (!place?.opening_hours?.weekday_text) return null;

    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Giờ mở cửa</Text>
        {place.opening_hours.weekday_text.map((hours, index) => (
          <Text key={index} style={styles.hoursText}>{hours}</Text>
        ))}
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Đang tải thông tin...</Text>
      </View>
    );
  }

  if (!place) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={64} color={COLORS.textSecondary} />
        <Text style={styles.errorText}>Không thể tải thông tin địa điểm</Text>
      </View>
    );
  }

  const renderAddToScheduleModal = () => (
    <Modal
      visible={showAddToScheduleModal}
      transparent={true}
      animationType="slide"
      onRequestClose={() => setShowAddToScheduleModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Thêm vào lịch trình</Text>
            <TouchableOpacity onPress={() => setShowAddToScheduleModal(false)}>
              <Ionicons name="close" size={24} color="#333" />
            </TouchableOpacity>
          </View>
          
          <Text style={styles.modalSubtitle}>
            Chọn chuyến đi để thêm "{place?.name}" vào lịch trình:
          </Text>
          
          <ScrollView style={styles.tripsList}>
            {trips.map(trip => (
              <TouchableOpacity
                key={trip.id}
                style={styles.tripItem}
                onPress={() => addToSchedule(trip)}
              >
                <View style={styles.tripInfo}>
                  <Text style={styles.tripName}>{trip.title}</Text>
                  <Text style={styles.tripDestination}>{trip.destination}</Text>
                  <Text style={styles.tripDates}>
                    {new Date(trip.startDate).toLocaleDateString('vi-VN')} - {new Date(trip.endDate).toLocaleDateString('vi-VN')}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#666" />
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {renderImageGallery()}
      {renderBasicInfo()}
      {renderActionButtons()}
      {renderMap()}
      {renderOpeningHours()}
      {renderAddToScheduleModal()}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  actionButton: {
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
    borderRadius: 8,
    flex: 1,
    marginHorizontal: 6,
    paddingVertical: 12,
  },
  actionButtonText: {
    color: COLORS.textPrimary,
    fontSize: 12,
    fontWeight: '500',
    marginTop: 6,
  },
  actionButtons: {
    borderBottomColor: '#e0e0e0',
    borderBottomWidth: 1,
    flexDirection: 'row',
    paddingHorizontal: 10,
    paddingVertical: 20,
  },
  activeIndicator: {
    backgroundColor: '#fff',
  },
  basicInfo: {
    borderBottomColor: '#e0e0e0',
    borderBottomWidth: 1,
    padding: 20,
  },
  container: {
    backgroundColor: '#fff',
    flex: 1,
  },
  errorContainer: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  errorText: {
    color: COLORS.textSecondary,
    fontSize: 16,
    marginTop: 16,
    textAlign: 'center',
  },
  favoriteButtonOverlay: {
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 24,
    height: 48,
    justifyContent: 'center',
    position: 'absolute',
    right: 16,
    top: 16,
    width: 48,
  },
  fullMapButton: {
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    marginTop: 12,
    paddingVertical: 12,
  },
  fullMapText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  hoursText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginBottom: 4,
  },
  imageContainer: {
    height: 250,
    position: 'relative',
  },
  imageIndicator: {
    bottom: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    left: 0,
    position: 'absolute',
    right: 0,
  },
  indicator: {
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    borderRadius: 4,
    height: 8,
    marginHorizontal: 4,
    width: 8,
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
    borderRadius: 12,
    height: 200,
    overflow: 'hidden',
  },
  mapPlaceholder: {
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    height: 200,
    justifyContent: 'center',
  },
  mapPlaceholderText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  mapSection: {
    borderBottomColor: '#e0e0e0',
    borderBottomWidth: 1,
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '70%',
  },
  modalHeader: {
    alignItems: 'center',
    borderBottomColor: '#eee',
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
  },
  modalOverlay: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalSubtitle: {
    color: '#666',
    fontSize: 14,
    padding: 16,
    paddingBottom: 8,
  },
  modalTitle: {
    color: '#333',
    fontSize: 18,
    fontWeight: '600',
  },
  noImageContainer: {
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    height: 250,
    justifyContent: 'center',
  },
  noImageText: {
    color: COLORS.textSecondary,
    fontSize: 16,
    marginTop: 12,
  },
  placeAddress: {
    color: COLORS.textSecondary,
    fontSize: 16,
    lineHeight: 22,
    marginBottom: 16,
  },
  placeImage: {
    height: 250,
    width: width,
  },
  placeName: {
    color: COLORS.textPrimary,
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  priceContainer: {
    alignItems: 'flex-end',
  },
  priceLevel: {
    color: COLORS.success,
    fontSize: 18,
    fontWeight: 'bold',
  },
  priceLevelText: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  ratingContainer: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  ratingRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  ratingText: {
    color: COLORS.textPrimary,
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 6,
  },
  reviewCount: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginLeft: 8,
  },
  section: {
    borderBottomColor: '#e0e0e0',
    borderBottomWidth: 1,
    padding: 20,
  },
  sectionTitle: {
    color: COLORS.textPrimary,
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  statusContainer: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  statusText: {
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 8,
  },
  tripDates: {
    color: '#999',
    fontSize: 12,
  },
  tripDestination: {
    color: '#666',
    fontSize: 14,
    marginBottom: 2,
  },
  tripInfo: {
    flex: 1,
  },
  tripItem: {
    alignItems: 'center',
    borderBottomColor: '#f0f0f0',
    borderBottomWidth: 1,
    flexDirection: 'row',
    padding: 16,
  },
  tripName: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  tripsList: {
    maxHeight: 300,
  },
});

export default ChiTietDiemDenScreen;