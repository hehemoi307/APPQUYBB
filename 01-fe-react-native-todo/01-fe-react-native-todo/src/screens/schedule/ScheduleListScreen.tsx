import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';
import { useFocusEffect } from '@react-navigation/native';

import { ScheduleStackParamList, ScheduleItem, Trip } from '../../types';
import { scheduleService } from '../../services/scheduleService';
import { loadTrips } from '../../services/storageService';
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
  groupSchedulesByDate,
} from '../../utils/scheduleUtils';
import { formatDate } from '../../utils/tripUtils';
import { COLORS } from '../../utils/constants';

type Props = {
  navigation: StackNavigationProp<ScheduleStackParamList, 'DanhSachLichTrinh'>;
};

const ScheduleListScreen: React.FC<Props> = ({ navigation }) => {
  const [schedules, setSchedules] = useState<ScheduleItem[]>([]);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'day' | 'week' | 'trip'>('day');
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);
  const [showTripModal, setShowTripModal] = useState(false);
  const [tripModalMode, setTripModalMode] = useState<'view' | 'create'>('view');

  useFocusEffect(
    useCallback(() => {
      loadSchedulesData();
    }, [viewMode, selectedDate, selectedTrip])
  );

  const loadSchedulesData = async () => {
    try {
      setLoading(true);
      
      // Load trips
      const tripsData = await loadTrips();
      setTrips(tripsData);

      // Load schedules based on view mode
      let schedulesData: ScheduleItem[] = [];
      
      if (viewMode === 'day') {
        schedulesData = await scheduleService.getSchedulesByDate(selectedDate);
      } else if (viewMode === 'week') {
        const startOfWeek = new Date(selectedDate);
        startOfWeek.setDate(selectedDate.getDate() - selectedDate.getDay());
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6);
        schedulesData = await scheduleService.getSchedulesInRange(startOfWeek, endOfWeek);
      } else if (viewMode === 'trip' && selectedTrip) {
        schedulesData = await scheduleService.getSchedulesByTrip(selectedTrip.id);
      }

      setSchedules(schedulesData);
    } catch (error) {
      console.error('Error loading schedules:', error);
      Alert.alert('Lỗi', 'Không thể tải danh sách lịch trình');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadSchedulesData();
    setRefreshing(false);
  };

  const handleDateChange = (direction: 'prev' | 'next') => {
    const newDate = new Date(selectedDate);
    if (viewMode === 'day') {
      newDate.setDate(selectedDate.getDate() + (direction === 'next' ? 1 : -1));
    } else if (viewMode === 'week') {
      newDate.setDate(selectedDate.getDate() + (direction === 'next' ? 7 : -7));
    }
    setSelectedDate(newDate);
  };

  const getScheduleStatus = (schedule: ScheduleItem) => {
    const startTime = new Date(schedule.startTime);
    const endTime = new Date(schedule.endTime);
    
    if (isActivityCompleted(endTime)) {
      return { status: 'completed', color: '#4CAF50', icon: 'checkmark-circle' };
    } else if (isActivityActive(startTime, endTime)) {
      return { status: 'active', color: '#FF9800', icon: 'play-circle' };
    } else if (isActivityUpcoming(startTime)) {
      return { status: 'upcoming', color: '#2196F3', icon: 'time' };
    } else {
      return { status: 'scheduled', color: '#666', icon: 'calendar-outline' };
    }
  };

  const renderScheduleItem = (schedule: ScheduleItem) => {
    const trip = trips.find(t => t.id === schedule.tripId);
    const status = getScheduleStatus(schedule);
    const duration = calculateDuration(new Date(schedule.startTime), new Date(schedule.endTime));

    return (
      <TouchableOpacity
        key={schedule.id}
        style={styles.scheduleItem}
        onPress={() => navigation.navigate('ChiTietLichTrinh', { scheduleId: schedule.id })}
      >
        <View style={styles.scheduleLeft}>
          <View style={[styles.typeIndicator, { backgroundColor: getActivityTypeColor(schedule.type) }]}>
            <Ionicons 
              name={getActivityTypeIcon(schedule.type) as any} 
              size={16} 
              color="#fff" 
            />
          </View>
          <View style={styles.timeColumn}>
            <Text style={styles.timeText}>
              {formatTime(new Date(schedule.startTime))}
            </Text>
            <Text style={styles.durationText}>
              {formatDuration(duration)}
            </Text>
          </View>
        </View>

        <View style={styles.scheduleContent}>
          <View style={styles.scheduleHeader}>
            <Text style={styles.scheduleTitle} numberOfLines={1}>
              {schedule.title}
            </Text>
            <Ionicons 
              name={status.icon as any} 
              size={16} 
              color={status.color} 
            />
          </View>
          
          {schedule.location && (
            <Text style={styles.locationText} numberOfLines={1}>
              <Ionicons name="location-outline" size={12} color="#666" />
              {' '}{schedule.location}
            </Text>
          )}
          
          <View style={styles.scheduleFooter}>
            <Text style={styles.typeText}>
              {getActivityTypeLabel(schedule.type)}
            </Text>
            {trip && (
              <Text style={styles.tripText} numberOfLines={1}>
                {trip.title}
              </Text>
            )}
          </View>

          {schedule.cost && (
            <Text style={styles.costText}>
              {schedule.cost.toLocaleString('vi-VN')} ₫
            </Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const renderDayView = () => {
    const daySchedules = schedules.filter(schedule => {
      const scheduleDate = new Date(schedule.startTime).toDateString();
      return scheduleDate === selectedDate.toDateString();
    });

    if (daySchedules.length === 0) {
      return (
        <View style={styles.emptyState}>
          <Ionicons name="calendar-outline" size={64} color="#ccc" />
          <Text style={styles.emptyText}>Không có hoạt động nào trong ngày</Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => {
              // Chọn chuyến đi trước khi tạo lịch trình
              if (trips.length === 0) {
                Alert.alert('Thông báo', 'Vui lòng tạo chuyến đi trước khi thêm lịch trình');
                return;
              }
              if (trips.length === 1) {
                navigation.navigate('TaoLichTrinh', { tripId: trips[0].id });
              } else {
                setTripModalMode('create');
                setShowTripModal(true);
              }
            }}
          >
            <Text style={styles.addButtonText}>Thêm hoạt động</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <ScrollView 
        style={styles.scheduleList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        {daySchedules.map(renderScheduleItem)}
      </ScrollView>
    );
  };

  const renderWeekView = () => {
    const groupedSchedules = groupSchedulesByDate(schedules);
    const dates = Object.keys(groupedSchedules).sort();

    if (dates.length === 0) {
      return (
        <View style={styles.emptyState}>
          <Ionicons name="calendar-outline" size={64} color="#ccc" />
          <Text style={styles.emptyText}>Không có hoạt động nào trong tuần</Text>
        </View>
      );
    }

    return (
      <ScrollView 
        style={styles.scheduleList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        {dates.map(dateKey => {
          const date = new Date(dateKey);
          const daySchedules = groupedSchedules[dateKey];
          
          return (
            <View key={dateKey} style={styles.daySection}>
              <Text style={styles.dayHeader}>
                {formatDate(date)} ({daySchedules.length} hoạt động)
              </Text>
              {daySchedules.map(renderScheduleItem)}
            </View>
          );
        })}
      </ScrollView>
    );
  };

  const renderTripModal = () => (
    <Modal
      visible={showTripModal}
      transparent={true}
      animationType="slide"
      onRequestClose={() => setShowTripModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {tripModalMode === 'view' ? 'Chọn chuyến đi' : 'Chọn chuyến đi để thêm lịch trình'}
            </Text>
            <TouchableOpacity onPress={() => setShowTripModal(false)}>
              <Ionicons name="close" size={24} color="#333" />
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.tripList}>
            {trips.map(trip => (
              <TouchableOpacity
                key={trip.id}
                style={[
                  styles.tripItem,
                  selectedTrip?.id === trip.id && styles.selectedTripItem
                ]}
                onPress={() => {
                  if (tripModalMode === 'view') {
                    setSelectedTrip(trip);
                    setViewMode('trip');
                    setShowTripModal(false);
                  } else {
                    // Mode create - navigate to create schedule
                    navigation.navigate('TaoLichTrinh', { tripId: trip.id });
                    setShowTripModal(false);
                  }
                }}
              >
                <Text style={styles.tripName}>{trip.title}</Text>
                <Text style={styles.tripDestination}>{trip.destination}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  return (
    <View style={styles.container}>
      {/* Header với điều hướng */}
      <View style={styles.header}>
        <View style={styles.dateNavigation}>
          <TouchableOpacity onPress={() => handleDateChange('prev')}>
            <Ionicons name="chevron-back" size={24} color={COLORS.primary} />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.dateDisplay}>
            <Text style={styles.dateText}>
              {viewMode === 'day' 
                ? formatDate(selectedDate)
                : viewMode === 'week'
                ? `Tuần ${Math.ceil(selectedDate.getDate() / 7)}`
                : selectedTrip?.title || 'Chọn chuyến đi'
              }
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity onPress={() => handleDateChange('next')}>
            <Ionicons name="chevron-forward" size={24} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        <View style={styles.viewModeSelector}>
          {(['day', 'week', 'trip'] as const).map(mode => (
            <TouchableOpacity
              key={mode}
              style={[
                styles.viewModeButton,
                viewMode === mode && styles.activeViewModeButton
              ]}
              onPress={() => {
                if (mode === 'trip') {
                  setTripModalMode('view');
                  setShowTripModal(true);
                } else {
                  setViewMode(mode);
                }
              }}
            >
              <Text style={[
                styles.viewModeText,
                viewMode === mode && styles.activeViewModeText
              ]}>
                {mode === 'day' ? 'Ngày' : mode === 'week' ? 'Tuần' : 'Chuyến đi'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Nội dung */}
      {loading ? (
        <View style={styles.centerContainer}>
          <Text>Đang tải...</Text>
        </View>
      ) : viewMode === 'day' ? renderDayView() : renderWeekView()}

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => {
          // Chọn chuyến đi trước khi tạo lịch trình
          if (trips.length === 0) {
            Alert.alert('Thông báo', 'Vui lòng tạo chuyến đi trước khi thêm lịch trình');
            return;
          }
          if (trips.length === 1 || selectedTrip) {
            const tripId = selectedTrip?.id || trips[0].id;
            navigation.navigate('TaoLichTrinh', { tripId });
          } else {
            setTripModalMode('create');
            setShowTripModal(true);
          }
        }}
      >
        <Ionicons name="add" size={24} color="#fff" />
      </TouchableOpacity>

      {renderTripModal()}
    </View>
  );
};

const styles = StyleSheet.create({
  activeViewModeButton: {
    backgroundColor: COLORS.primary,
  },
  activeViewModeText: {
    color: '#fff',
    fontWeight: '600',
  },
  addButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 24,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  addButtonText: {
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
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
  },
  dateDisplay: {
    alignItems: 'center',
    flex: 1,
  },
  dateNavigation: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  dateText: {
    color: '#333',
    fontSize: 18,
    fontWeight: '600',
  },
  dayHeader: {
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    paddingHorizontal: 4,
    paddingVertical: 8,
  },
  daySection: {
    marginVertical: 8,
  },
  durationText: {
    color: '#666',
    fontSize: 12,
    marginTop: 2,
  },
  emptyState: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  emptyText: {
    color: '#666',
    fontSize: 16,
    marginBottom: 24,
    marginTop: 16,
    textAlign: 'center',
  },
  fab: {
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: 28,
    bottom: 16,
    elevation: 4,
    height: 56,
    justifyContent: 'center',
    position: 'absolute',
    right: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    width: 56,
  },
  header: {
    backgroundColor: '#fff',
    borderBottomColor: '#eee',
    borderBottomWidth: 1,
    paddingBottom: 8,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  locationText: {
    color: '#666',
    fontSize: 12,
    marginBottom: 8,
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
  modalTitle: {
    color: '#333',
    fontSize: 18,
    fontWeight: '600',
  },
  scheduleContent: {
    flex: 1,
  },
  scheduleFooter: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  scheduleHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  scheduleItem: {
    backgroundColor: '#fff',
    borderRadius: 12,
    elevation: 2,
    flexDirection: 'row',
    marginVertical: 6,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  scheduleLeft: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    marginRight: 12,
  },
  scheduleList: {
    flex: 1,
    paddingHorizontal: 16,
  },
  scheduleTitle: {
    color: '#333',
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
  },
  selectedTripItem: {
    backgroundColor: '#e3f2fd',
  },
  timeColumn: {
    alignItems: 'center',
  },
  timeText: {
    color: '#333',
    fontSize: 14,
    fontWeight: '600',
  },
  tripDestination: {
    color: '#666',
    fontSize: 14,
  },
  tripItem: {
    borderBottomColor: '#f0f0f0',
    borderBottomWidth: 1,
    padding: 16,
  },
  tripList: {
    maxHeight: 300,
  },
  tripName: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  tripText: {
    color: COLORS.primary,
    flex: 1,
    fontSize: 12,
    textAlign: 'right',
  },
  typeIndicator: {
    alignItems: 'center',
    borderRadius: 16,
    height: 32,
    justifyContent: 'center',
    marginRight: 8,
    width: 32,
  },
  typeText: {
    color: '#666',
    fontSize: 12,
  },
  viewModeButton: {
    alignItems: 'center',
    borderRadius: 18,
    flex: 1,
    paddingVertical: 8,
  },
  viewModeSelector: {
    backgroundColor: '#f0f0f0',
    borderRadius: 20,
    flexDirection: 'row',
    padding: 2,
  },
  viewModeText: {
    color: '#666',
    fontSize: 14,
  },
});

export default ScheduleListScreen;