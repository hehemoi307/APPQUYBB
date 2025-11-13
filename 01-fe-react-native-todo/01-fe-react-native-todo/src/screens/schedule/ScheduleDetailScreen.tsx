import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Linking,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';

import { ScheduleStackParamList, ScheduleItem, Trip } from '../../types';
import { scheduleService } from '../../services/scheduleService';
import { loadTrip } from '../../services/storageService';
import { 
  formatTime,
  formatTimeRange,
  formatDuration,
  calculateDuration,
  getActivityTypeLabel,
  getActivityTypeIcon,
  getActivityTypeColor,
  isActivityActive,
  isActivityCompleted,
  isActivityUpcoming,
} from '../../utils/scheduleUtils';
import { formatDate, formatCurrency } from '../../utils/tripUtils';
import { COLORS } from '../../utils/constants';

type Props = {
  navigation: StackNavigationProp<ScheduleStackParamList, 'ChiTietLichTrinh'>;
  route: RouteProp<ScheduleStackParamList, 'ChiTietLichTrinh'>;
};

const ScheduleDetailScreen: React.FC<Props> = ({ navigation, route }) => {
  const { scheduleId } = route.params;
  
  const [schedule, setSchedule] = useState<ScheduleItem | null>(null);
  const [trip, setTrip] = useState<Trip | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadScheduleData();
  }, []);

  const loadScheduleData = async () => {
    try {
      setLoading(true);
      
      const scheduleData = await scheduleService.getScheduleById(scheduleId);
      if (scheduleData) {
        setSchedule(scheduleData);
        
        // Load trip information
        const tripData = await loadTrip(scheduleData.tripId);
        setTrip(tripData);
      } else {
        Alert.alert('Lỗi', 'Không tìm thấy lịch trình này', [
          { text: 'OK', onPress: () => navigation.goBack() }
        ]);
      }
    } catch (error) {
      console.error('Error loading schedule:', error);
      Alert.alert('Lỗi', 'Không thể tải thông tin lịch trình');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    if (schedule) {
      navigation.navigate('SuaLichTrinh', { scheduleId: schedule.id });
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Xác nhận xóa',
      'Bạn có chắc chắn muốn xóa hoạt động này khỏi lịch trình?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: confirmDelete,
        },
      ]
    );
  };

  const confirmDelete = async () => {
    if (!schedule) return;
    
    try {
      await scheduleService.deleteSchedule(schedule.id);
      Alert.alert('Thành công', 'Đã xóa hoạt động khỏi lịch trình', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      console.error('Error deleting schedule:', error);
      Alert.alert('Lỗi', 'Không thể xóa lịch trình. Vui lòng thử lại.');
    }
  };

  const openMaps = () => {
    if (!schedule?.location) return;
    
    const query = encodeURIComponent(schedule.location);
    const url = Platform.OS === 'ios'
      ? `maps://app?q=${query}`
      : `geo:0,0?q=${query}`;
    
    Linking.openURL(url).catch(() => {
      // Fallback to Google Maps web
      const webUrl = `https://www.google.com/maps/search/?api=1&query=${query}`;
      Linking.openURL(webUrl);
    });
  };

  const getScheduleStatus = () => {
    if (!schedule) return { status: 'scheduled', color: '#666', icon: 'calendar-outline', text: 'Đã lên lịch' };
    
    const startTime = new Date(schedule.startTime);
    const endTime = new Date(schedule.endTime);
    
    if (isActivityCompleted(endTime)) {
      return { status: 'completed', color: '#4CAF50', icon: 'checkmark-circle', text: 'Đã hoàn thành' };
    } else if (isActivityActive(startTime, endTime)) {
      return { status: 'active', color: '#FF9800', icon: 'play-circle', text: 'Đang diễn ra' };
    } else if (isActivityUpcoming(startTime)) {
      return { status: 'upcoming', color: '#2196F3', icon: 'time', text: 'Sắp diễn ra' };
    } else {
      return { status: 'scheduled', color: '#666', icon: 'calendar-outline', text: 'Đã lên lịch' };
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <Text>Đang tải...</Text>
      </View>
    );
  }

  if (!schedule || !trip) {
    return (
      <View style={styles.centerContainer}>
        <Text>Không tìm thấy thông tin lịch trình</Text>
      </View>
    );
  }

  const status = getScheduleStatus();
  const duration = calculateDuration(new Date(schedule.startTime), new Date(schedule.endTime));

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={[styles.typeIndicator, { backgroundColor: getActivityTypeColor(schedule.type) }]}>
            <Ionicons 
              name={getActivityTypeIcon(schedule.type) as any} 
              size={24} 
              color="#fff" 
            />
          </View>
          
          <View style={styles.headerContent}>
            <Text style={styles.title}>{schedule.title}</Text>
            <Text style={styles.typeLabel}>{getActivityTypeLabel(schedule.type)}</Text>
          </View>
          
          <View style={styles.statusBadge}>
            <Ionicons name={status.icon as any} size={16} color={status.color} />
            <Text style={[styles.statusText, { color: status.color }]}>
              {status.text}
            </Text>
          </View>
        </View>

        <Text style={styles.tripName}>
          <Ionicons name="airplane-outline" size={14} color="#666" />
          {' '}{trip.title}
        </Text>
      </View>

      {/* Time Info */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons name="time-outline" size={20} color={COLORS.primary} />
          <Text style={styles.sectionTitle}>Thời gian</Text>
        </View>
        
        <View style={styles.timeInfo}>
          <View style={styles.timeRow}>
            <Text style={styles.timeLabel}>Ngày:</Text>
            <Text style={styles.timeValue}>{formatDate(new Date(schedule.startTime))}</Text>
          </View>
          <View style={styles.timeRow}>
            <Text style={styles.timeLabel}>Giờ:</Text>
            <Text style={styles.timeValue}>
              {formatTimeRange(new Date(schedule.startTime), new Date(schedule.endTime))}
            </Text>
          </View>
          <View style={styles.timeRow}>
            <Text style={styles.timeLabel}>Thời lượng:</Text>
            <Text style={styles.timeValue}>{formatDuration(duration)}</Text>
          </View>
        </View>
      </View>

      {/* Location */}
      {schedule.location && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="location-outline" size={20} color={COLORS.primary} />
            <Text style={styles.sectionTitle}>Địa điểm</Text>
          </View>
          
          <TouchableOpacity style={styles.locationCard} onPress={openMaps}>
            <Text style={styles.locationText}>{schedule.location}</Text>
            <Ionicons name="map-outline" size={20} color={COLORS.primary} />
          </TouchableOpacity>
        </View>
      )}

      {/* Description */}
      {schedule.description && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="document-text-outline" size={20} color={COLORS.primary} />
            <Text style={styles.sectionTitle}>Mô tả</Text>
          </View>
          <Text style={styles.descriptionText}>{schedule.description}</Text>
        </View>
      )}

      {/* Cost */}
      {schedule.cost && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="card-outline" size={20} color={COLORS.primary} />
            <Text style={styles.sectionTitle}>Chi phí</Text>
          </View>
          <Text style={styles.costText}>{formatCurrency(schedule.cost)}</Text>
        </View>
      )}

      {/* Notes */}
      {schedule.notes && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="clipboard-outline" size={20} color={COLORS.primary} />
            <Text style={styles.sectionTitle}>Ghi chú</Text>
          </View>
          <Text style={styles.notesText}>{schedule.notes}</Text>
        </View>
      )}

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={[styles.actionButton, styles.editButton]}
          onPress={handleEdit}
        >
          <Ionicons name="pencil" size={20} color="#fff" />
          <Text style={styles.buttonText}>Chỉnh sửa</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.deleteButton]}
          onPress={handleDelete}
        >
          <Ionicons name="trash" size={20} color="#fff" />
          <Text style={styles.buttonText}>Xóa</Text>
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
    marginVertical: 24,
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
  costText: {
    color: '#4CAF50',
    fontSize: 18,
    fontWeight: 'bold',
  },
  deleteButton: {
    backgroundColor: '#F44336',
  },
  descriptionText: {
    color: '#666',
    fontSize: 14,
    lineHeight: 20,
  },
  editButton: {
    backgroundColor: COLORS.primary,
  },
  header: {
    backgroundColor: '#fff',
    borderBottomColor: '#eee',
    borderBottomWidth: 1,
    padding: 20,
  },
  headerContent: {
    flex: 1,
  },
  headerTop: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    marginBottom: 12,
  },
  locationCard: {
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderColor: '#e9ecef',
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 12,
  },
  locationText: {
    color: '#333',
    flex: 1,
    fontSize: 14,
  },
  notesText: {
    color: '#666',
    fontSize: 14,
    fontStyle: 'italic',
    lineHeight: 20,
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 8,
    padding: 16,
  },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: 12,
  },
  sectionTitle: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  statusBadge: {
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 12,
    flexDirection: 'row',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  timeInfo: {
    gap: 8,
  },
  timeLabel: {
    color: '#666',
    fontSize: 14,
  },
  timeRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timeValue: {
    color: '#333',
    fontSize: 14,
    fontWeight: '600',
  },
  title: {
    color: '#333',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  tripName: {
    color: '#666',
    fontSize: 14,
  },
  typeIndicator: {
    alignItems: 'center',
    borderRadius: 24,
    height: 48,
    justifyContent: 'center',
    marginRight: 16,
    width: 48,
  },
  typeLabel: {
    color: '#666',
    fontSize: 14,
  },
});

export default ScheduleDetailScreen;