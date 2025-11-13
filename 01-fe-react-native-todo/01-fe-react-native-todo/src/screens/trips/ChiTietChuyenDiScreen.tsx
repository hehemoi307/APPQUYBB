import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';

import { Trip, TripStackParamList } from '../../types';
import { getTripById, deleteTrip, loadExpenses, loadSchedules } from '../../services/storageService';
import { formatDate, formatCurrency, calculateDays } from '../../utils/tripUtils';
import LoadingScreen from '../../components/LoadingScreen';

type Props = {
  navigation: StackNavigationProp<TripStackParamList, 'ChiTietChuyenDi'>;
  route: RouteProp<TripStackParamList, 'ChiTietChuyenDi'>;
};

const TripDetailScreen: React.FC<Props> = ({ navigation, route }) => {
  const [trip, setTrip] = useState<Trip | null>(null);
  const [loading, setLoading] = useState(true);
  const [totalExpenses, setTotalExpenses] = useState(0);
  const [scheduleCount, setScheduleCount] = useState(0);

  useEffect(() => {
    loadTripData();
  }, [route.params.tripId]);

  const loadTripData = async () => {
    try {
      const tripData = await getTripById(route.params.tripId);
      setTrip(tripData);

      if (tripData) {
        // Load expenses
        const expenses = await loadExpenses(tripData.id);
        const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
        setTotalExpenses(total);

        // Load schedules
        const schedules = await loadSchedules(tripData.id);
        setScheduleCount(schedules.length);
      }
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể tải thông tin chuyến đi');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTrip = () => {
    Alert.alert(
      'Xóa chuyến đi',
      'Bạn có chắc chắn muốn xóa chuyến đi này? Tất cả dữ liệu liên quan sẽ bị xóa.',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteTrip(route.params.tripId);
              navigation.navigate('DanhSachChuyenDi');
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

  if (loading) {
    return <LoadingScreen message="Đang tải thông tin chuyến đi..." />;
  }

  if (!trip) {
    return (
      <View style={styles.centerContainer}>
        <Text>Không tìm thấy chuyến đi</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{trip.title}</Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(trip.status) }]}>
          <Text style={styles.statusText}>{getStatusText(trip.status)}</Text>
        </View>
      </View>

      <View style={styles.infoCard}>
        <View style={styles.infoRow}>
          <Ionicons name="location" size={20} color="#2196F3" />
          <Text style={styles.infoLabel}>Điểm đến:</Text>
          <Text style={styles.infoValue}>{trip.destination}</Text>
        </View>

        <View style={styles.infoRow}>
          <Ionicons name="calendar" size={20} color="#2196F3" />
          <Text style={styles.infoLabel}>Thời gian:</Text>
          <Text style={styles.infoValue}>
            {formatDate(trip.startDate)} - {formatDate(trip.endDate)}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Ionicons name="wallet" size={20} color="#2196F3" />
          <Text style={styles.infoLabel}>Ngân sách:</Text>
          <Text style={styles.infoValue}>{formatCurrency(trip.budget)}</Text>
        </View>

        <View style={styles.infoRow}>
          <Ionicons name="card" size={20} color="#FF5722" />
          <Text style={styles.infoLabel}>Đã chi:</Text>
          <Text style={styles.infoValue}>{formatCurrency(totalExpenses)}</Text>
        </View>

        <View style={styles.infoRow}>
          <Ionicons name="time" size={20} color="#4CAF50" />
          <Text style={styles.infoLabel}>Hoạt động:</Text>
          <Text style={styles.infoValue}>{scheduleCount} hoạt động</Text>
        </View>

        {trip.description ? (
          <View style={styles.descriptionSection}>
            <Text style={styles.descriptionLabel}>Mô tả:</Text>
            <Text style={styles.descriptionText}>{trip.description}</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={[styles.actionButton, styles.editButton]}
          onPress={() => navigation.navigate('SuaChuyenDi', { tripId: trip.id })}
        >
          <Ionicons name="pencil" size={20} color="#fff" />
          <Text style={styles.buttonText}>Chỉnh sửa</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.deleteButton]}
          onPress={handleDeleteTrip}
        >
          <Ionicons name="trash" size={20} color="#fff" />
          <Text style={styles.buttonText}>Xóa</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.quickActions}>
        <TouchableOpacity 
          style={styles.quickActionCard}
          onPress={() => {
            Alert.alert('Thông báo', 'Tính năng chi tiêu đang được phát triển');
          }}
        >
          <Ionicons name="wallet" size={32} color="#2196F3" />
          <Text style={styles.quickActionTitle}>Chi tiêu</Text>
          <Text style={styles.quickActionSubtitle}>Quản lý chi phí</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.quickActionCard}
          onPress={() => {
            Alert.alert('Thông báo', 'Tính năng lịch trình đang được phát triển');
          }}
        >
          <Ionicons name="calendar" size={32} color="#4CAF50" />
          <Text style={styles.quickActionTitle}>Lịch trình</Text>
          <Text style={styles.quickActionSubtitle}>Xem kế hoạch</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  actionButton: {
    alignItems: 'center',
    borderRadius: 8,
    flex: 1,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    paddingVertical: 12,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginHorizontal: 16,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  centerContainer: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  container: {
    backgroundColor: '#f5f5f5',
    flex: 1,
  },
  deleteButton: {
    backgroundColor: '#F44336',
  },
  descriptionLabel: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  descriptionSection: {
    borderTopColor: '#eee',
    borderTopWidth: 1,
    marginTop: 16,
    paddingTop: 16,
  },
  descriptionText: {
    color: '#666',
    fontSize: 14,
    lineHeight: 20,
  },
  editButton: {
    backgroundColor: '#2196F3',
  },
  header: {
    alignItems: 'center',
    backgroundColor: '#fff',
    borderBottomColor: '#eee',
    borderBottomWidth: 1,
    padding: 20,
  },
  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    elevation: 2,
    margin: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  infoLabel: {
    color: '#666',
    fontSize: 16,
    marginLeft: 12,
    minWidth: 80,
  },
  infoRow: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: 16,
  },
  infoValue: {
    color: '#333',
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
  },
  quickActionCard: {
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    elevation: 2,
    flex: 1,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  quickActionSubtitle: {
    color: '#666',
    fontSize: 12,
    marginTop: 4,
  },
  quickActionTitle: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
    marginTop: 8,
  },
  quickActions: {
    flexDirection: 'row',
    gap: 12,
    margin: 16,
  },
  statusBadge: {
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  statusText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  title: {
    color: '#333',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
});

export default TripDetailScreen;