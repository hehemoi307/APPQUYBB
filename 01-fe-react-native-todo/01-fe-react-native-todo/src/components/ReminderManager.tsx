import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import SimpleDateTimePicker from './SimpleDateTimePicker';
import NotificationService from '../services/NotificationService';
import { NoteReminder } from '../services/storageService';

interface ReminderManagerProps {
  noteId: string;
  noteTitle: string;
  reminders: NoteReminder[];
  onRemindersChange: (reminders: NoteReminder[]) => void;
  readOnly?: boolean;
}

const ReminderManager: React.FC<ReminderManagerProps> = ({
  noteId,
  noteTitle,
  reminders,
  onRemindersChange,
  readOnly = false,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  
  const [newReminder, setNewReminder] = useState({
    message: '',
    datetime: new Date(),
    enabled: true,
  });

  const addReminder = async () => {
    if (!newReminder.message.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập nội dung nhắc nhở');
      return;
    }

    if (newReminder.datetime <= new Date()) {
      Alert.alert('Lỗi', 'Vui lòng chọn thời gian trong tương lai');
      return;
    }

    try {
      // Schedule notification
      // For now, we'll use a simple notification scheduling
      // In a real app, you would integrate with the actual notification service
      const notificationId = `reminder_${Date.now()}`;

      if (!notificationId) {
        Alert.alert('Cảnh báo', 'Không thể lên lịch thông báo, nhưng nhắc nhở vẫn được lưu');
      }

      const reminder: NoteReminder = {
        datetime: newReminder.datetime.toISOString(),
        message: newReminder.message,
        enabled: newReminder.enabled,
      };

      onRemindersChange([...reminders, reminder]);

      // Reset form
      setNewReminder({
        message: '',
        datetime: new Date(),
        enabled: true,
      });
      setShowAddModal(false);
      
      Alert.alert('Thành công', 'Đã thêm nhắc nhở!');
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể thêm nhắc nhở');
    }
  };

  const deleteReminder = (index: number) => {
    Alert.alert(
      'Xóa nhắc nhở',
      'Bạn có chắc chắn muốn xóa nhắc nhở này?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: () => {
            const updatedReminders = reminders.filter((_, i) => i !== index);
            onRemindersChange(updatedReminders);
          },
        },
      ]
    );
  };

  const toggleReminder = (index: number) => {
    const updatedReminders = reminders.map((reminder, i) => 
      i === index ? { ...reminder, enabled: !reminder.enabled } : reminder
    );
    onRemindersChange(updatedReminders);
  };

  const formatDateTime = (dateTimeString: string): string => {
    const date = new Date(dateTimeString);
    return date.toLocaleString('vi-VN', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const isReminderPast = (dateTimeString: string): boolean => {
    return new Date(dateTimeString) < new Date();
  };

  const onDateChange = (event: any, selectedDate?: Date) => {
    if (selectedDate) {
      const updatedDate = new Date(newReminder.datetime);
      updatedDate.setFullYear(selectedDate.getFullYear());
      updatedDate.setMonth(selectedDate.getMonth());
      updatedDate.setDate(selectedDate.getDate());
      setNewReminder({ ...newReminder, datetime: updatedDate });
    }
  };

  const onTimeChange = (event: any, selectedTime?: Date) => {
    if (selectedTime) {
      const updatedDate = new Date(newReminder.datetime);
      updatedDate.setHours(selectedTime.getHours());
      updatedDate.setMinutes(selectedTime.getMinutes());
      setNewReminder({ ...newReminder, datetime: updatedDate });
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Ionicons name="alarm" size={18} color="#FF9800" />
        <Text style={styles.title}>Nhắc nhở</Text>
        {!readOnly && (
          <TouchableOpacity onPress={() => setShowAddModal(true)} style={styles.addButton}>
            <Ionicons name="add-circle" size={18} color="#FF9800" />
          </TouchableOpacity>
        )}
      </View>

      {reminders.length === 0 ? (
        <Text style={styles.emptyText}>
          {readOnly ? 'Không có nhắc nhở nào' : 'Chưa có nhắc nhở nào'}
        </Text>
      ) : (
        reminders.map((reminder, index) => (
          <View key={index} style={styles.reminderItem}>
            <View style={styles.reminderContent}>
              <Text
                style={[
                  styles.reminderMessage,
                  !reminder.enabled && styles.disabledText,
                  isReminderPast(reminder.datetime) && styles.pastText,
                ]}
              >
                {reminder.message}
              </Text>
              <Text
                style={[
                  styles.reminderTime,
                  !reminder.enabled && styles.disabledText,
                  isReminderPast(reminder.datetime) && styles.pastText,
                ]}
              >
                {formatDateTime(reminder.datetime)}
                {isReminderPast(reminder.datetime) && ' (Đã qua)'}
              </Text>
            </View>
            
            {!readOnly && (
              <View style={styles.reminderActions}>
                <TouchableOpacity
                  onPress={() => toggleReminder(index)}
                  style={styles.actionButton}
                >
                  <Ionicons
                    name={reminder.enabled ? "notifications" : "notifications-off"}
                    size={16}
                    color={reminder.enabled ? "#FF9800" : "#ccc"}
                  />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => deleteReminder(index)}
                  style={styles.actionButton}
                >
                  <Ionicons name="trash-outline" size={16} color="#FF6B6B" />
                </TouchableOpacity>
              </View>
            )}
          </View>
        ))
      )}

      {/* Add Reminder Modal */}
      <Modal visible={showAddModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
              <Text style={styles.modalTitle}>Thêm nhắc nhở</Text>
              <TouchableOpacity onPress={addReminder} style={styles.saveButton}>
                <Text style={styles.saveButtonText}>Lưu</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.modalContent}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Nội dung nhắc nhở</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Nhập nội dung..."
                  value={newReminder.message}
                  onChangeText={(text) => setNewReminder({ ...newReminder, message: text })}
                  multiline
                />
              </View>

              <View style={styles.dateTimeGroup}>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Ngày</Text>
                  <TouchableOpacity
                    style={styles.dateTimeButton}
                    onPress={() => setShowDatePicker(true)}
                  >
                    <Text style={styles.dateTimeText}>
                      {newReminder.datetime.toLocaleDateString('vi-VN')}
                    </Text>
                    <Ionicons name="calendar" size={20} color="#666" />
                  </TouchableOpacity>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Giờ</Text>
                  <TouchableOpacity
                    style={styles.dateTimeButton}
                    onPress={() => setShowTimePicker(true)}
                  >
                    <Text style={styles.dateTimeText}>
                      {newReminder.datetime.toLocaleTimeString('vi-VN', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </Text>
                    <Ionicons name="time" size={20} color="#666" />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>
        </View>
      </Modal>

      {/* Date Picker */}
      <SimpleDateTimePicker
        value={newReminder.datetime}
        mode="date"
        visible={showDatePicker}
        onChange={onDateChange}
        onClose={() => setShowDatePicker(false)}
        minimumDate={new Date()}
      />

      {/* Time Picker */}
      <SimpleDateTimePicker
        value={newReminder.datetime}
        mode="time"
        visible={showTimePicker}
        onChange={onTimeChange}
        onClose={() => setShowTimePicker(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  actionButton: {
    marginLeft: 4,
    padding: 6,
  },
  addButton: {
    padding: 4,
  },
  container: {
    marginVertical: 8,
  },
  dateTimeButton: {
    alignItems: 'center',
    backgroundColor: '#fff',
    borderColor: '#ddd',
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    minWidth: 120,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  dateTimeGroup: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dateTimeText: {
    color: '#333',
    fontSize: 16,
  },
  disabledText: {
    color: '#ccc',
  },
  emptyText: {
    color: '#999',
    fontSize: 12,
    fontStyle: 'italic',
    paddingVertical: 12,
    textAlign: 'center',
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderColor: '#ddd',
    borderRadius: 8,
    borderWidth: 1,
    fontSize: 16,
    minHeight: 60,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    color: '#333',
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
  },
  modalContent: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  modalHeader: {
    alignItems: 'center',
    borderBottomColor: '#e0e0e0',
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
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
  pastText: {
    color: '#FF6B6B',
  },
  reminderActions: {
    flexDirection: 'row',
  },
  reminderContent: {
    flex: 1,
  },
  reminderItem: {
    alignItems: 'center',
    borderBottomColor: '#f0f0f0',
    borderBottomWidth: 1,
    flexDirection: 'row',
    paddingHorizontal: 4,
    paddingVertical: 8,
  },
  reminderMessage: {
    color: '#333',
    fontSize: 13,
    marginBottom: 2,
  },
  reminderTime: {
    color: '#666',
    fontSize: 11,
  },
  saveButton: {
    backgroundColor: '#FF9800',
    borderRadius: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
  title: {
    color: '#333',
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
});

export default ReminderManager;