import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';

interface SimpleDateTimePickerProps {
  value: Date;
  mode: 'date' | 'time';
  display?: 'default' | 'spinner';
  onChange: (event: any, selectedDate?: Date) => void;
  minimumDate?: Date;
  visible: boolean;
  onClose: () => void;
}

const SimpleDateTimePicker: React.FC<SimpleDateTimePickerProps> = ({
  value,
  mode,
  onChange,
  minimumDate = new Date(),
  visible,
  onClose,
}) => {
  const { theme } = useTheme();
  const [selectedDate, setSelectedDate] = useState(value);

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 10 }, (_, i) => currentYear + i);
  const months = [
    'Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6',
    'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'
  ];
  const hours = Array.from({ length: 24 }, (_, i) => i);
  const minutes = Array.from({ length: 60 }, (_, i) => i);

  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const handleDateChange = (type: 'year' | 'month' | 'day' | 'hour' | 'minute', value: number) => {
    const newDate = new Date(selectedDate);
    
    switch (type) {
      case 'year':
        newDate.setFullYear(value);
        break;
      case 'month':
        newDate.setMonth(value);
        break;
      case 'day':
        newDate.setDate(value);
        break;
      case 'hour':
        newDate.setHours(value);
        break;
      case 'minute':
        newDate.setMinutes(value);
        break;
    }
    
    setSelectedDate(newDate);
  };

  const handleConfirm = () => {
    if (selectedDate < minimumDate) {
      Alert.alert('Lỗi', 'Vui lòng chọn thời gian trong tương lai');
      return;
    }
    onChange(null, selectedDate);
    onClose();
  };

  const styles = StyleSheet.create({
    button: {
      borderRadius: 8,
      flex: 1,
      marginHorizontal: 4,
      paddingHorizontal: 24,
      paddingVertical: 12,
    },
    buttonContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    buttonText: {
      fontSize: 16,
      fontWeight: '500',
      textAlign: 'center',
    },
    cancelButton: {
      backgroundColor: theme.surface,
      borderColor: theme.border,
      borderWidth: 1,
    },
    cancelButtonText: {
      color: theme.text,
    },
    closeButton: {
      padding: 4,
    },
    confirmButton: {
      backgroundColor: theme.primary,
    },
    confirmButtonText: {
      color: '#fff',
    },
    header: {
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 20,
    },
    modalContainer: {
      backgroundColor: theme.card,
      borderRadius: 12,
      maxWidth: 400,
      padding: 20,
      width: '85%',
    },
    modalOverlay: {
      alignItems: 'center',
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      flex: 1,
      justifyContent: 'center',
    },
    pickerColumn: {
      flex: 1,
      maxHeight: 150,
    },
    pickerContainer: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      marginBottom: 20,
    },
    pickerItem: {
      borderRadius: 6,
      marginVertical: 2,
      paddingHorizontal: 4,
      paddingVertical: 8,
    },
    pickerItemText: {
      color: theme.text,
      fontSize: 16,
      textAlign: 'center',
    },
    pickerLabel: {
      color: theme.text,
      fontSize: 14,
      fontWeight: '500',
      marginBottom: 8,
      textAlign: 'center',
    },
    selectedPickerItem: {
      backgroundColor: theme.primary,
    },
    selectedPickerItemText: {
      color: '#fff',
      fontWeight: '500',
    },
    title: {
      color: theme.text,
      fontSize: 18,
      fontWeight: '600',
    },
  });

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <View style={styles.header}>
            <Text style={styles.title}>
              {mode === 'date' ? 'Chọn ngày' : 'Chọn giờ'}
            </Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color={theme.text} />
            </TouchableOpacity>
          </View>

          <View style={styles.pickerContainer}>
            {mode === 'date' ? (
              <>
                {/* Day Picker */}
                <View style={styles.pickerColumn}>
                  <Text style={styles.pickerLabel}>Ngày</Text>
                  <ScrollView showsVerticalScrollIndicator={false}>
                    {Array.from({ length: getDaysInMonth(selectedDate.getFullYear(), selectedDate.getMonth()) }, (_, i) => i + 1).map(day => (
                      <TouchableOpacity
                        key={day}
                        style={[
                          styles.pickerItem,
                          selectedDate.getDate() === day && styles.selectedPickerItem
                        ]}
                        onPress={() => handleDateChange('day', day)}
                      >
                        <Text style={[
                          styles.pickerItemText,
                          selectedDate.getDate() === day && styles.selectedPickerItemText
                        ]}>
                          {day}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>

                {/* Month Picker */}
                <View style={styles.pickerColumn}>
                  <Text style={styles.pickerLabel}>Tháng</Text>
                  <ScrollView showsVerticalScrollIndicator={false}>
                    {months.map((month, index) => (
                      <TouchableOpacity
                        key={index}
                        style={[
                          styles.pickerItem,
                          selectedDate.getMonth() === index && styles.selectedPickerItem
                        ]}
                        onPress={() => handleDateChange('month', index)}
                      >
                        <Text style={[
                          styles.pickerItemText,
                          selectedDate.getMonth() === index && styles.selectedPickerItemText
                        ]}>
                          {month}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>

                {/* Year Picker */}
                <View style={styles.pickerColumn}>
                  <Text style={styles.pickerLabel}>Năm</Text>
                  <ScrollView showsVerticalScrollIndicator={false}>
                    {years.map(year => (
                      <TouchableOpacity
                        key={year}
                        style={[
                          styles.pickerItem,
                          selectedDate.getFullYear() === year && styles.selectedPickerItem
                        ]}
                        onPress={() => handleDateChange('year', year)}
                      >
                        <Text style={[
                          styles.pickerItemText,
                          selectedDate.getFullYear() === year && styles.selectedPickerItemText
                        ]}>
                          {year}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              </>
            ) : (
              <>
                {/* Hour Picker */}
                <View style={styles.pickerColumn}>
                  <Text style={styles.pickerLabel}>Giờ</Text>
                  <ScrollView showsVerticalScrollIndicator={false}>
                    {hours.map(hour => (
                      <TouchableOpacity
                        key={hour}
                        style={[
                          styles.pickerItem,
                          selectedDate.getHours() === hour && styles.selectedPickerItem
                        ]}
                        onPress={() => handleDateChange('hour', hour)}
                      >
                        <Text style={[
                          styles.pickerItemText,
                          selectedDate.getHours() === hour && styles.selectedPickerItemText
                        ]}>
                          {hour.toString().padStart(2, '0')}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>

                {/* Minute Picker */}
                <View style={styles.pickerColumn}>
                  <Text style={styles.pickerLabel}>Phút</Text>
                  <ScrollView showsVerticalScrollIndicator={false}>
                    {minutes.filter(minute => minute % 5 === 0).map(minute => (
                      <TouchableOpacity
                        key={minute}
                        style={[
                          styles.pickerItem,
                          selectedDate.getMinutes() === minute && styles.selectedPickerItem
                        ]}
                        onPress={() => handleDateChange('minute', minute)}
                      >
                        <Text style={[
                          styles.pickerItemText,
                          selectedDate.getMinutes() === minute && styles.selectedPickerItemText
                        ]}>
                          {minute.toString().padStart(2, '0')}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              </>
            )}
          </View>

          <View style={styles.buttonContainer}>
            <TouchableOpacity style={[styles.button, styles.cancelButton]} onPress={onClose}>
              <Text style={[styles.buttonText, styles.cancelButtonText]}>Hủy</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.button, styles.confirmButton]} onPress={handleConfirm}>
              <Text style={[styles.buttonText, styles.confirmButtonText]}>Xác nhận</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default SimpleDateTimePicker;