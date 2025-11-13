import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';
import { useFocusEffect } from '@react-navigation/native';

import { Trip, TripStackParamList } from '../../types';
import { loadTrips, deleteTrip } from '../../services/storageService';
import LoadingScreen from '../../components/LoadingScreen';
import EmptyState from '../../components/EmptyState';
import { filterWithVietnameseSearch } from '../../utils/searchUtils';
import { COLORS } from '../../utils/constants';

type Props = {
  navigation: StackNavigationProp<TripStackParamList, 'DanhSachChuyenDi'>;
};

const TripListScreen: React.FC<Props> = ({ navigation }) => {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [filteredTrips, setFilteredTrips] = useState<Trip[]>([]);
  const [searchText, setSearchText] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadTripsData = async () => {
    try {
      const tripsData = await loadTrips();
      setTrips(tripsData);
      filterTrips(tripsData, searchText);
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể tải danh sách chuyến đi');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const filterTrips = (tripsData: Trip[], search: string) => {
    const filtered = filterWithVietnameseSearch(
      tripsData,
      search,
      (trip) => [trip.title, trip.destination, trip.description || '']
    );
    setFilteredTrips(filtered);
  };

  const handleSearch = (text: string) => {
    setSearchText(text);
    filterTrips(trips, text);
  };

  useFocusEffect(
    React.useCallback(() => {
      loadTripsData();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadTripsData();
  };

  const handleDeleteTrip = (tripId: string) => {
    Alert.alert(
      'Xóa chuyến đi',
      'Bạn có chắc chắn muốn xóa chuyến đi này?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteTrip(tripId);
              loadTripsData();
            } catch (error) {
              Alert.alert('Lỗi', 'Không thể xóa chuyến đi');
            }
          },
        },
      ]
    );
  };

  const getStatusColor = (status: Trip['status']) => {
    switch (status) {
      case 'planning':
        return '#FFA726';
      case 'ongoing':
        return '#66BB6A';
      case 'completed':
        return '#42A5F5';
      default:
        return '#9E9E9E';
    }
  };

  const getStatusText = (status: Trip['status']) => {
    switch (status) {
      case 'planning':
        return 'Lên kế hoạch';
      case 'ongoing':
        return 'Đang diễn ra';
      case 'completed':
        return 'Hoàn thành';
      default:
        return 'Không xác định';
    }
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  };

  const renderTripItem = ({ item }: { item: Trip }) => (
    <TouchableOpacity
      style={styles.tripCard}
      onPress={() => navigation.navigate('ChiTietChuyenDi', { tripId: item.id })}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.tripTitle}>{item.title}</Text>
        <View style={styles.cardActions}>
          <TouchableOpacity
            onPress={() => navigation.navigate('SuaChuyenDi', { tripId: item.id })}
            style={styles.actionButton}
          >
            <Ionicons name="pencil" size={20} color="#2196F3" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => handleDeleteTrip(item.id)}
            style={styles.actionButton}
          >
            <Ionicons name="trash" size={20} color="#F44336" />
          </TouchableOpacity>
        </View>
      </View>
      
      <View style={styles.tripInfo}>
        <View style={styles.infoRow}>
          <Ionicons name="location" size={16} color="#666" />
          <Text style={styles.infoText}>{item.destination}</Text>
        </View>
        
        <View style={styles.infoRow}>
          <Ionicons name="calendar" size={16} color="#666" />
          <Text style={styles.infoText}>
            {formatDate(item.startDate)} - {formatDate(item.endDate)}
          </Text>
        </View>
        
        <View style={styles.infoRow}>
          <Ionicons name="wallet" size={16} color="#666" />
          <Text style={styles.infoText}>{formatCurrency(item.budget)}</Text>
        </View>
        
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{getStatusText(item.status)}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return <LoadingScreen message="Đang tải danh sách chuyến đi..." />;
  }

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color={COLORS.textTertiary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Tìm kiếm chuyến đi, điểm đến..."
            value={searchText}
            onChangeText={handleSearch}
            placeholderTextColor={COLORS.textTertiary}
          />
          {searchText.length > 0 && (
            <TouchableOpacity onPress={() => handleSearch('')}>
              <Ionicons name="close-circle" size={20} color={COLORS.textTertiary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <FlatList
        data={filteredTrips}
        renderItem={renderTripItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={filteredTrips.length === 0 ? styles.emptyContainer : undefined}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={() => (
          <EmptyState
            icon="airplane-outline"
            title="Chưa có chuyến đi nào"
            subtitle="Hãy tạo chuyến đi đầu tiên của bạn và bắt đầu lên kế hoạch cho cuộc phiêu lưu!"
            actionText="Tạo chuyến đi mới"
            onAction={() => navigation.navigate('TaoChuyenDi')}
          />
        )}
      />
      
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('TaoChuyenDi')}
      >
        <Ionicons name="add" size={24} color="#fff" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  actionButton: {
    marginLeft: 8,
    padding: 8,
  },
  cardActions: {
    flexDirection: 'row',
  },
  cardHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  container: {
    backgroundColor: '#f5f5f5',
    flex: 1,
  },
  emptyContainer: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  fab: {
    alignItems: 'center',
    backgroundColor: '#2196F3',
    borderRadius: 28,
    bottom: 24,
    elevation: 8,
    height: 56,
    justifyContent: 'center',
    position: 'absolute',
    right: 24,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    width: 56,
  },
  infoRow: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  infoText: {
    color: '#666',
    fontSize: 14,
    marginLeft: 8,
  },
  searchBar: {
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderColor: COLORS.border,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  searchContainer: {
    backgroundColor: COLORS.surface,
    borderBottomColor: COLORS.border,
    borderBottomWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchInput: {
    color: COLORS.textPrimary,
    flex: 1,
    fontSize: 16,
    marginLeft: 8,
    paddingVertical: 4,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    borderRadius: 16,
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  tripCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    elevation: 3,
    margin: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  tripInfo: {
    gap: 8,
  },
  tripTitle: {
    color: '#333',
    flex: 1,
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default TripListScreen;