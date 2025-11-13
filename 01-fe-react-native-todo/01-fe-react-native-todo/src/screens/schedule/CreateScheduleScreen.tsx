import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  Platform,
  Modal,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';

import { ScheduleStackParamList, ScheduleItem, Trip } from '../../types';
import { scheduleService } from '../../services/scheduleService';
import { loadTrip } from '../../services/storageService';
import { 
  formatTime,
  getActivityTypeLabel,
  getActivityTypeIcon,
  getActivityTypeColor,
  validateSchedule,
  suggestAvailableTime,
} from '../../utils/scheduleUtils';
import { formatDate } from '../../utils/tripUtils';
import { COLORS } from '../../utils/constants';

type Props = {
  navigation: StackNavigationProp<ScheduleStackParamList, 'TaoLichTrinh'>;
  route: RouteProp<ScheduleStackParamList, 'TaoLichTrinh'>;
};

const CreateScheduleScreen: React.FC<Props> = ({ navigation, route }) => {
  const { tripId } = route.params;
  
  const [trip, setTrip] = useState<Trip | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [startDate, setStartDate] = useState(new Date());
  const [startTime, setStartTime] = useState(new Date());
  const [endTime, setEndTime] = useState(new Date(Date.now() + 2 * 60 * 60 * 1000)); // +2 hours
  const [type, setType] = useState<ScheduleItem['type']>('attraction');
  const [cost, setCost] = useState('');
  const [notes, setNotes] = useState('');
  
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showStartTimePicker, setShowStartTimePicker] = useState(false);
  const [showEndTimePicker, setShowEndTimePicker] = useState(false);
  const [showTypeModal, setShowTypeModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [existingSchedules, setExistingSchedules] = useState<ScheduleItem[]>([]);

  const activityTypes: { type: ScheduleItem['type']; label: string; icon: string; color: string }[] = [
    { type: 'attraction', label: 'Tham quan', icon: 'camera-outline', color: '#FF6B6B' },
    { type: 'restaurant', label: 'Ăn uống', icon: 'restaurant-outline', color: '#96CEB4' },
    { type: 'hotel', label: 'Lưu trú', icon: 'bed-outline', color: '#45B7D1' },
    { type: 'transport', label: 'Di chuyển', icon: 'car-outline', color: '#4ECDC4' },
    { type: 'other', label: 'Khác', icon: 'ellipsis-horizontal-outline', color: '#FECA57' },
  ];

  useEffect(() => {
    loadTripData();
    loadExistingSchedules();
  }, []);

  useEffect(() => {
    // Cập nhật endTime khi startTime thay đổi (giữ duration 2 tiếng)
    const newEndTime = new Date(startTime.getTime() + 2 * 60 * 60 * 1000);
    setEndTime(newEndTime);
  }, [startTime]);

  const loadTripData = async () => {
    try {
      const tripData = await loadTrip(tripId);
      if (tripData) {
        setTrip(tripData);
        
        // Set default date to trip start date
        const tripStartDate = new Date(tripData.startDate);
        setStartDate(tripStartDate);
        
        // Set default time
        const now = new Date();
        const defaultStart = new Date(tripStartDate);
        defaultStart.setHours(now.getHours(), now.getMinutes(), 0, 0);
        
        setStartTime(defaultStart);
      } else {
        Alert.alert('Lỗi', 'Không tìm thấy chuyến đi', [
          { text: 'OK', onPress: () => navigation.goBack() }
        ]);
      }
    } catch (error) {
      console.error('Error loading trip:', error);
      Alert.alert('Lỗi', 'Không thể tải thông tin chuyến đi');
    }
  };

  const loadExistingSchedules = async () => {
    try {
      const schedules = await scheduleService.getSchedulesByTrip(tripId);
      setExistingSchedules(schedules);
    } catch (error) {
      console.error('Error loading existing schedules:', error);
    }
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setStartDate(selectedDate);
      
      // Update startTime to use new date
      const newStartTime = new Date(startTime);
      newStartTime.setFullYear(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate());
      setStartTime(newStartTime);
    }
  };

  const handleStartTimeChange = (event: any, selectedTime?: Date) => {
    setShowStartTimePicker(false);
    if (selectedTime) {
      const newStartTime = new Date(startDate);
      newStartTime.setHours(selectedTime.getHours(), selectedTime.getMinutes(), 0, 0);
      setStartTime(newStartTime);
    }
  };

  const handleEndTimeChange = (event: any, selectedTime?: Date) => {
    setShowEndTimePicker(false);
    if (selectedTime) {
      const newEndTime = new Date(startDate);
      newEndTime.setHours(selectedTime.getHours(), selectedTime.getMinutes(), 0, 0);
      setEndTime(newEndTime);
    }
  };

  const checkTimeConflict = async () => {
    const conflicts = await scheduleService.checkTimeConflict(tripId, startTime, endTime);
    if (conflicts.length > 0) {
      const conflictTitles = conflicts.map(c => c.title).join(', ');
      Alert.alert(
        'Xung đột thời gian',
        `Thời gian này trùng với: ${conflictTitles}\n\nBạn có muốn tiếp tục không?`,
        [
          { text: 'Hủy', style: 'cancel' },
          { text: 'Tiếp tục', onPress: handleSave }
        ]
      );
      return false;
    }
    return true;
  };

  const handleSave = async () => {
    if (loading) return;

    // Validate input
    const scheduleData = {
      tripId,
      title: title.trim(),
      description: description.trim(),
      startTime,
      endTime,
      location: location.trim(),
      type,
      cost: cost ? parseFloat(cost) : undefined,
      notes: notes.trim(),
    };

    const validation = validateSchedule(scheduleData);
    if (!validation.isValid) {
      Alert.alert('Lỗi nhập liệu', validation.errors.join('\n'));
      return;
    }

    try {
      setLoading(true);

      // Create schedule
      await scheduleService.addSchedule(scheduleData);

      Alert.alert(
        'Thành công', 
        'Đã thêm hoạt động vào lịch trình',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (error) {
      console.error('Error creating schedule:', error);
      Alert.alert('Lỗi', 'Không thể tạo lịch trình. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveWithConflictCheck = async () => {
    const noConflict = await checkTimeConflict();
    if (noConflict) {
      await handleSave();
    }
  };

  const getSuggestedTimes = () => {
    const suggestions = suggestAvailableTime(startDate, 120, existingSchedules);
    return suggestions.slice(0, 3);
  };

  const renderTypeModal = () => (
    <Modal
      visible={showTypeModal}
      transparent={true}
      animationType="slide"
      onRequestClose={() => setShowTypeModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Chọn loại hoạt động</Text>
            <TouchableOpacity onPress={() => setShowTypeModal(false)}>
              <Ionicons name="close" size={24} color="#333" />
            </TouchableOpacity>
          </View>
          
          <View style={styles.typeList}>
            {activityTypes.map(activityType => (
              <TouchableOpacity
                key={activityType.type}
                style={[
                  styles.typeItem,
                  type === activityType.type && styles.selectedTypeItem
                ]}
                onPress={() => {
                  setType(activityType.type);
                  setShowTypeModal(false);
                }}
              >
                <View style={[styles.typeIcon, { backgroundColor: activityType.color }]}>
                  <Ionicons name={activityType.icon as any} size={20} color="#fff" />
                </View>
                <Text style={styles.typeLabel}>{activityType.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>
    </Modal>
  );

  if (!trip) {
    return (
      <View style={styles.centerContainer}>
        <Text>Đang tải...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.form}>
        {/* Trip Info */}
        <View style={styles.tripInfo}>
          <Text style={styles.tripTitle}>{trip.title}</Text>
          <Text style={styles.tripDates}>
            {formatDate(new Date(trip.startDate))} - {formatDate(new Date(trip.endDate))}
          </Text>
        </View>

        {/* Activity Type */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Loại hoạt động *</Text>
          <TouchableOpacity
            style={styles.typeSelector}
            onPress={() => setShowTypeModal(true)}
          >
            <View style={[styles.typeIcon, { backgroundColor: getActivityTypeColor(type) }]}>
              <Ionicons name={getActivityTypeIcon(type) as any} size={20} color="#fff" />
            </View>
            <Text style={styles.typeText}>{getActivityTypeLabel(type)}</Text>
            <Ionicons name="chevron-down" size={20} color="#666" />
          </TouchableOpacity>
        </View>

        {/* Title */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Tên hoạt động *</Text>
          <TextInput
            style={styles.input}
            placeholder="Ví dụ: Tham quan Hồ Xuân Hương"
            value={title}
            onChangeText={setTitle}
            maxLength={100}
          />
        </View>

        {/* Date */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Ngày *</Text>
          <TouchableOpacity
            style={styles.dateTimeButton}
            onPress={() => setShowDatePicker(true)}
          >
            <Ionicons name="calendar-outline" size={20} color={COLORS.primary} />
            <Text style={styles.dateTimeText}>{formatDate(startDate)}</Text>
          </TouchableOpacity>
        </View>

        {/* Time Range */}
        <View style={styles.timeSection}>
          <View style={styles.timeGroup}>
            <Text style={styles.label}>Thời gian bắt đầu *</Text>
            <TouchableOpacity
              style={styles.dateTimeButton}
              onPress={() => setShowStartTimePicker(true)}
            >
              <Ionicons name="time-outline" size={20} color={COLORS.primary} />
              <Text style={styles.dateTimeText}>{formatTime(startTime)}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.timeGroup}>
            <Text style={styles.label}>Thời gian kết thúc *</Text>
            <TouchableOpacity
              style={styles.dateTimeButton}
              onPress={() => setShowEndTimePicker(true)}
            >
              <Ionicons name="time-outline" size={20} color={COLORS.primary} />
              <Text style={styles.dateTimeText}>{formatTime(endTime)}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Suggested Times */}
        {getSuggestedTimes().length > 0 && (
          <View style={styles.suggestionsSection}>
            <Text style={styles.suggestionsTitle}>Gợi ý thời gian trống:</Text>
            <View style={styles.suggestionsRow}>
              {getSuggestedTimes().map((suggestedTime, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.suggestionButton}
                  onPress={() => {
                    setStartTime(suggestedTime);
                  }}
                >
                  <Text style={styles.suggestionText}>{formatTime(suggestedTime)}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Location */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Địa điểm</Text>
          <TextInput
            style={styles.input}
            placeholder="Ví dụ: Đà Lạt, Lâm Đồng"
            value={location}
            onChangeText={setLocation}
            maxLength={200}
          />
        </View>

        {/* Description */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Mô tả</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Mô tả chi tiết về hoạt động..."
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
            maxLength={500}
          />
        </View>

        {/* Cost */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Chi phí dự kiến (VNĐ)</Text>
          <TextInput
            style={styles.input}
            placeholder="0"
            value={cost}
            onChangeText={setCost}
            keyboardType="numeric"
          />
        </View>

        {/* Notes */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Ghi chú</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Ghi chú thêm về hoạt động..."
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={2}
            textAlignVertical="top"
            maxLength={300}
          />
        </View>

        {/* Date/Time Pickers */}
        {showDatePicker && (
          <DateTimePicker
            value={startDate}
            mode="date"
            display="default"
            onChange={handleDateChange}
            minimumDate={new Date(trip.startDate)}
            maximumDate={new Date(trip.endDate)}
          />
        )}

        {showStartTimePicker && (
          <DateTimePicker
            value={startTime}
            mode="time"
            display="default"
            onChange={handleStartTimeChange}
          />
        )}

        {showEndTimePicker && (
          <DateTimePicker
            value={endTime}
            mode="time"
            display="default"
            onChange={handleEndTimeChange}
          />
        )}

        {/* Save Button */}
        <TouchableOpacity
          style={[styles.saveButton, loading && styles.disabledButton]}
          onPress={handleSaveWithConflictCheck}
          disabled={loading}
        >
          <Text style={styles.saveButtonText}>
            {loading ? 'Đang lưu...' : 'Thêm vào lịch trình'}
          </Text>
        </TouchableOpacity>
      </View>

      {renderTypeModal()}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  centerContainer: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  container: {
    backgroundColor: '#f5f5f5',
    flex: 1,
  },
  dateTimeButton: {
    alignItems: 'center',
    backgroundColor: '#fff',
    borderColor: '#ddd',
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  dateTimeText: {
    color: '#333',
    fontSize: 16,
    marginLeft: 8,
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  form: {
    padding: 16,
  },
  input: {
    backgroundColor: '#fff',
    borderColor: '#ddd',
    borderRadius: 8,
    borderWidth: 1,
    color: '#333',
    fontSize: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '60%',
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
  saveButton: {
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    marginTop: 16,
    paddingVertical: 16,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  selectedTypeItem: {
    backgroundColor: '#e3f2fd',
  },
  suggestionButton: {
    backgroundColor: COLORS.primary + '20',
    borderColor: COLORS.primary + '40',
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  suggestionText: {
    color: COLORS.primary,
    fontSize: 12,
  },
  suggestionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  suggestionsSection: {
    marginBottom: 16,
  },
  suggestionsTitle: {
    color: '#666',
    fontSize: 14,
    marginBottom: 8,
  },
  textArea: {
    minHeight: 80,
  },
  timeGroup: {
    flex: 1,
    marginHorizontal: 4,
  },
  timeSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  tripDates: {
    color: '#666',
    fontSize: 14,
  },
  tripInfo: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 16,
    padding: 16,
  },
  tripTitle: {
    color: '#333',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  typeIcon: {
    alignItems: 'center',
    borderRadius: 16,
    height: 32,
    justifyContent: 'center',
    marginRight: 12,
    width: 32,
  },
  typeItem: {
    alignItems: 'center',
    borderRadius: 8,
    flexDirection: 'row',
    marginBottom: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  typeLabel: {
    color: '#333',
    fontSize: 16,
  },
  typeList: {
    padding: 16,
  },
  typeSelector: {
    alignItems: 'center',
    backgroundColor: '#fff',
    borderColor: '#ddd',
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  typeText: {
    color: '#333',
    flex: 1,
    fontSize: 16,
  },
});

export default CreateScheduleScreen;