import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';

import { Trip, TripStackParamList } from '../../types';
import { saveTrip, getTripById } from '../../services/storageService';

type Props = {
  navigation: StackNavigationProp<TripStackParamList, 'SuaChuyenDi'>;
  route: RouteProp<TripStackParamList, 'SuaChuyenDi'>;
};

const EditTripScreen: React.FC<Props> = ({ navigation, route }) => {
  const [trip, setTrip] = useState<Trip | null>(null);
  const [title, setTitle] = useState('');
  const [destination, setDestination] = useState('');
  const [description, setDescription] = useState('');
  const [budget, setBudget] = useState('');
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [status, setStatus] = useState<Trip['status']>('planning');
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    loadTripData();
  }, []);

  const loadTripData = async () => {
    try {
      const tripData = await getTripById(route.params.tripId);
      if (tripData) {
        setTrip(tripData);
        setTitle(tripData.title);
        setDestination(tripData.destination);
        setDescription(tripData.description || '');
        setBudget(tripData.budget.toString());
        setStartDate(new Date(tripData.startDate));
        setEndDate(new Date(tripData.endDate));
        setStatus(tripData.status);
      } else {
        Alert.alert('Lỗi', 'Không tìm thấy chuyến đi', [
          { text: 'OK', onPress: () => navigation.goBack() }
        ]);
      }
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể tải thông tin chuyến đi');
    } finally {
      setInitialLoading(false);
    }
  };

  const handleSave = async () => {
    // Validation
    if (!title.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập tên chuyến đi');
      return;
    }
    
    if (!destination.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập điểm đến');
      return;
    }
    
    if (!budget.trim() || isNaN(Number(budget))) {
      Alert.alert('Lỗi', 'Vui lòng nhập ngân sách hợp lệ');
      return;
    }
    
    if (startDate >= endDate) {
      Alert.alert('Lỗi', 'Ngày kết thúc phải sau ngày bắt đầu');
      return;
    }

    if (!trip) return;

    setLoading(true);
    
    try {
      const updatedTrip: Trip = {
        ...trip,
        title: title.trim(),
        destination: destination.trim(),
        description: description.trim(),
        budget: Number(budget),
        startDate,
        endDate,
        status,
        updatedAt: new Date(),
      };
      
      await saveTrip(updatedTrip);
      Alert.alert('Thành công', 'Đã cập nhật chuyến đi', [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể cập nhật chuyến đi');
    } finally {
      setLoading(false);
    }
  };

  const onStartDateChange = (event: any, selectedDate?: Date) => {
    setShowStartDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setStartDate(selectedDate);
      if (selectedDate >= endDate) {
        const newEndDate = new Date(selectedDate);
        newEndDate.setDate(newEndDate.getDate() + 1);
        setEndDate(newEndDate);
      }
    }
  };

  const onEndDateChange = (event: any, selectedDate?: Date) => {
    setShowEndDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setEndDate(selectedDate);
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  if (initialLoading) {
    return (
      <View style={styles.centerContainer}>
        <Text>Đang tải...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.form}>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Tên chuyến đi *</Text>
          <TextInput
            style={styles.input}
            placeholder="Ví dụ: Du lịch Đà Lạt"
            value={title}
            onChangeText={setTitle}
            maxLength={100}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Điểm đến *</Text>
          <TextInput
            style={styles.input}
            placeholder="Ví dụ: Đà Lạt, Lâm Đồng"
            value={destination}
            onChangeText={setDestination}
            maxLength={100}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Mô tả</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Mô tả ngắn về chuyến đi..."
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
            maxLength={500}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Ngân sách (VNĐ) *</Text>
          <TextInput
            style={styles.input}
            placeholder="5000000"
            value={budget}
            onChangeText={setBudget}
            keyboardType="numeric"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Trạng thái</Text>
          <View style={styles.statusContainer}>
            {(['planning', 'ongoing', 'completed'] as const).map((statusOption) => (
              <TouchableOpacity
                key={statusOption}
                style={[
                  styles.statusButton,
                  status === statusOption && styles.activeStatusButton
                ]}
                onPress={() => setStatus(statusOption)}
              >
                <Text style={[
                  styles.statusButtonText,
                  status === statusOption && styles.activeStatusButtonText
                ]}>
                  {statusOption === 'planning' ? 'Lên kế hoạch' :
                   statusOption === 'ongoing' ? 'Đang diễn ra' : 'Hoàn thành'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.dateSection}>
          <View style={styles.dateGroup}>
            <Text style={styles.label}>Ngày bắt đầu *</Text>
            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => setShowStartDatePicker(true)}
            >
              <Ionicons name="calendar" size={20} color="#2196F3" />
              <Text style={styles.dateText}>{formatDate(startDate)}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.dateGroup}>
            <Text style={styles.label}>Ngày kết thúc *</Text>
            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => setShowEndDatePicker(true)}
            >
              <Ionicons name="calendar" size={20} color="#2196F3" />
              <Text style={styles.dateText}>{formatDate(endDate)}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {showStartDatePicker && (
          <DateTimePicker
            value={startDate}
            mode="date"
            display="default"
            onChange={onStartDateChange}
          />
        )}

        {showEndDatePicker && (
          <DateTimePicker
            value={endDate}
            mode="date"
            display="default"
            onChange={onEndDateChange}
            minimumDate={startDate}
          />
        )}

        <TouchableOpacity
          style={[styles.saveButton, loading && styles.disabledButton]}
          onPress={handleSave}
          disabled={loading}
        >
          <Text style={styles.saveButtonText}>
            {loading ? 'Đang lưu...' : 'Cập nhật chuyến đi'}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  activeStatusButton: {
    backgroundColor: '#2196F3',
    borderColor: '#2196F3',
  },
  activeStatusButtonText: {
    color: '#fff',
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
  dateButton: {
    alignItems: 'center',
    backgroundColor: '#fff',
    borderColor: '#ddd',
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  dateGroup: {
    flex: 1,
    marginHorizontal: 4,
  },
  dateSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  dateText: {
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
    marginBottom: 20,
  },
  label: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  saveButton: {
    alignItems: 'center',
    backgroundColor: '#2196F3',
    borderRadius: 8,
    marginTop: 20,
    paddingVertical: 16,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  statusButton: {
    alignItems: 'center',
    backgroundColor: '#fff',
    borderColor: '#ddd',
    borderRadius: 8,
    borderWidth: 1,
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  statusButtonText: {
    color: '#666',
    fontSize: 14,
  },
  statusContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  textArea: {
    minHeight: 100,
  },
});

export default EditTripScreen;