import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface Activity {
  id: string;
  title: string;
  time: string;
  location: string;
  type: 'sightseeing' | 'food' | 'transport' | 'accommodation' | 'entertainment' | 'other';
  note?: string;
  completed: boolean;
}

interface DaySchedule {
  date: string;
  activities: Activity[];
}

const ScheduleScreen: React.FC = () => {
  const [schedules, setSchedules] = useState<DaySchedule[]>([
    {
      date: '2025-10-15',
      activities: [
        {
          id: '1',
          title: 'Check-in khách sạn',
          time: '14:00',
          location: 'Khách sạn Mường Thanh',
          type: 'accommodation',
          note: 'Mang CMND và voucher',
          completed: false
        },
        {
          id: '2',
          title: 'Tham quan Cầu Rồng',
          time: '19:00',
          location: 'Cầu Rồng, Đà Nẵng',
          type: 'sightseeing',
          note: 'Cầu phun lửa vào 21h cuối tuần',
          completed: false
        },
        {
          id: '3',
          title: 'Ăn tối hải sản',
          time: '20:30',
          location: 'Chợ đêm Helio',
          type: 'food',
          completed: false
        }
      ]
    },
    {
      date: '2025-10-16',
      activities: [
        {
          id: '4',
          title: 'Tham quan Bà Nà Hills',
          time: '08:00',
          location: 'Bà Nà Hills',
          type: 'sightseeing',
          note: 'Mang áo ấm, trên núi lạnh',
          completed: false
        }
      ]
    }
  ]);

  const [selectedDate, setSelectedDate] = useState<string>('2025-10-15');
  const [modalVisible, setModalVisible] = useState(false);
  const [newActivity, setNewActivity] = useState({
    title: '',
    time: '',
    location: '',
    type: 'other' as Activity['type'],
    note: ''
  });

  const activityTypes = {
    sightseeing: { name: 'Tham quan', icon: 'camera-outline', color: '#2196F3' },
    food: { name: 'Ăn uống', icon: 'restaurant-outline', color: '#FF9800' },
    transport: { name: 'Di chuyển', icon: 'car-outline', color: '#607D8B' },
    accommodation: { name: 'Lưu trú', icon: 'bed-outline', color: '#9C27B0' },
    entertainment: { name: 'Giải trí', icon: 'game-controller-outline', color: '#E91E63' },
    other: { name: 'Khác', icon: 'ellipsis-horizontal-outline', color: '#795548' }
  };

  const addActivity = () => {
    if (!newActivity.title || !newActivity.time || !newActivity.location) {
      Alert.alert('Lỗi', 'Vui lòng điền đầy đủ thông tin');
      return;
    }

    const activity: Activity = {
      id: Date.now().toString(),
      title: newActivity.title,
      time: newActivity.time,
      location: newActivity.location,
      type: newActivity.type,
      note: newActivity.note,
      completed: false
    };

    setSchedules(prevSchedules => {
      const updatedSchedules = [...prevSchedules];
      const dayIndex = updatedSchedules.findIndex(day => day.date === selectedDate);
      
      if (dayIndex >= 0) {
        updatedSchedules[dayIndex].activities.push(activity);
        // Sắp xếp theo thời gian
        updatedSchedules[dayIndex].activities.sort((a, b) => a.time.localeCompare(b.time));
      } else {
        updatedSchedules.push({
          date: selectedDate,
          activities: [activity]
        });
        updatedSchedules.sort((a, b) => a.date.localeCompare(b.date));
      }
      
      return updatedSchedules;
    });

    setNewActivity({ title: '', time: '', location: '', type: 'other', note: '' });
    setModalVisible(false);
    Alert.alert('Thành công', 'Đã thêm hoạt động vào lịch trình!');
  };

  const toggleActivityComplete = (activityId: string) => {
    setSchedules(prevSchedules => 
      prevSchedules.map(day => 
        day.date === selectedDate 
          ? {
              ...day,
              activities: day.activities.map(activity =>
                activity.id === activityId 
                  ? { ...activity, completed: !activity.completed }
                  : activity
              )
            }
          : day
      )
    );
  };

  const deleteActivity = (activityId: string) => {
    Alert.alert(
      'Xác nhận xóa',
      'Bạn có chắc chắn muốn xóa hoạt động này?',
      [
        { text: 'Hủy', style: 'cancel' },
        { 
          text: 'Xóa', 
          style: 'destructive', 
          onPress: () => {
            setSchedules(prevSchedules => 
              prevSchedules.map(day => 
                day.date === selectedDate 
                  ? {
                      ...day,
                      activities: day.activities.filter(activity => activity.id !== activityId)
                    }
                  : day
              )
            );
          }
        }
      ]
    );
  };

  const getCurrentDaySchedule = (): Activity[] => {
    const daySchedule = schedules.find(day => day.date === selectedDate);
    return daySchedule ? daySchedule.activities : [];
  };

  const getDates = (): string[] => {
    const allDates = schedules.map(schedule => schedule.date);
    const today = new Date().toISOString().split('T')[0];
    
    // Thêm ngày hôm nay và vài ngày tiếp theo nếu chưa có
    for (let i = 0; i < 7; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      const dateString = date.toISOString().split('T')[0];
      if (!allDates.includes(dateString)) {
        allDates.push(dateString);
      }
    }
    
    return allDates.sort();
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    const days = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    return `${date.getDate()}/${date.getMonth() + 1} (${days[date.getDay()]})`;
  };

  const renderActivity = ({ item }: { item: Activity }) => (
    <View style={[styles.activityCard, item.completed && styles.activityCompleted]}>
      <View style={styles.activityHeader}>
        <View style={styles.activityMainInfo}>
          <TouchableOpacity 
            style={styles.checkBox}
            onPress={() => toggleActivityComplete(item.id)}
          >
            <Ionicons 
              name={item.completed ? 'checkmark-circle' : 'radio-button-off'} 
              size={24} 
              color={item.completed ? '#4CAF50' : '#ccc'} 
            />
          </TouchableOpacity>
          
          <View style={[styles.typeIcon, { backgroundColor: activityTypes[item.type].color }]}>
            <Ionicons name={activityTypes[item.type].icon as any} size={16} color="white" />
          </View>
          
          <View style={styles.activityDetails}>
            <Text style={[styles.activityTitle, item.completed && styles.completedText]}>
              {item.title}
            </Text>
            <View style={styles.activityInfo}>
              <Ionicons name="time-outline" size={14} color="#666" />
              <Text style={styles.activityTime}>{item.time}</Text>
            </View>
            <View style={styles.activityInfo}>
              <Ionicons name="location-outline" size={14} color="#666" />
              <Text style={styles.activityLocation}>{item.location}</Text>
            </View>
            {item.note && (
              <Text style={styles.activityNote}>{item.note}</Text>
            )}
          </View>
        </View>
        
        <TouchableOpacity onPress={() => deleteActivity(item.id)} style={styles.deleteButton}>
          <Ionicons name="trash-outline" size={16} color="#FF5722" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Lịch trình</Text>
        <TouchableOpacity style={styles.addButton} onPress={() => setModalVisible(true)}>
          <Ionicons name="add" size={24} color="white" />
        </TouchableOpacity>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dateSelector}>
        {getDates().map(date => (
          <TouchableOpacity
            key={date}
            style={[
              styles.dateItem,
              selectedDate === date && styles.selectedDateItem
            ]}
            onPress={() => setSelectedDate(date)}
          >
            <Text style={[
              styles.dateText,
              selectedDate === date && styles.selectedDateText
            ]}>
              {formatDate(date)}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <FlatList
        data={getCurrentDaySchedule()}
        renderItem={renderActivity}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="calendar-outline" size={48} color="#ccc" />
            <Text style={styles.emptyText}>Chưa có hoạt động nào</Text>
            <Text style={styles.emptySubText}>Thêm hoạt động cho ngày {formatDate(selectedDate)}</Text>
          </View>
        }
      />

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Thêm hoạt động - {formatDate(selectedDate)}</Text>
            
            <TextInput
              style={styles.input}
              placeholder="Tên hoạt động"
              value={newActivity.title}
              onChangeText={(text) => setNewActivity({...newActivity, title: text})}
            />
            
            <TextInput
              style={styles.input}
              placeholder="Thời gian (HH:MM)"
              value={newActivity.time}
              onChangeText={(text) => setNewActivity({...newActivity, time: text})}
            />
            
            <TextInput
              style={styles.input}
              placeholder="Địa điểm"
              value={newActivity.location}
              onChangeText={(text) => setNewActivity({...newActivity, location: text})}
            />

            <View style={styles.typeSelector}>
              <Text style={styles.typeLabel}>Loại hoạt động:</Text>
              <View style={styles.typeOptions}>
                {Object.entries(activityTypes).map(([key, type]) => (
                  <TouchableOpacity
                    key={key}
                    style={[
                      styles.typeOption,
                      newActivity.type === key && styles.typeOptionSelected,
                      { borderColor: type.color }
                    ]}
                    onPress={() => setNewActivity({...newActivity, type: key as Activity['type']})}
                  >
                    <Ionicons name={type.icon as any} size={16} color={type.color} />
                    <Text style={[styles.typeOptionText, { color: type.color }]}>
                      {type.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            
            <TextInput
              style={[styles.input, styles.noteInput]}
              placeholder="Ghi chú (không bắt buộc)"
              value={newActivity.note}
              onChangeText={(text) => setNewActivity({...newActivity, note: text})}
              multiline
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.cancelButton} onPress={() => setModalVisible(false)}>
                <Text style={styles.cancelButtonText}>Hủy</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.saveButton} onPress={addActivity}>
                <Text style={styles.saveButtonText}>Lưu</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  activityCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    elevation: 2,
    marginBottom: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  activityCompleted: {
    backgroundColor: '#f8f8f8',
    opacity: 0.7,
  },
  activityDetails: {
    flex: 1,
  },
  activityHeader: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  activityInfo: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
    marginBottom: 2,
  },
  activityLocation: {
    color: '#666',
    fontSize: 14,
  },
  activityMainInfo: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    flex: 1,
    gap: 12,
  },
  activityNote: {
    color: '#999',
    fontSize: 12,
    fontStyle: 'italic',
    marginTop: 4,
  },
  activityTime: {
    color: '#666',
    fontSize: 14,
  },
  activityTitle: {
    color: '#333',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  addButton: {
    alignItems: 'center',
    backgroundColor: '#2196F3',
    borderRadius: 25,
    height: 50,
    justifyContent: 'center',
    width: 50,
  },
  cancelButton: {
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    flex: 1,
    padding: 12,
  },
  cancelButtonText: {
    color: '#666',
    fontWeight: 'bold',
  },
  checkBox: {
    marginTop: 2,
  },
  completedText: {
    color: '#999',
    textDecorationLine: 'line-through',
  },
  container: {
    backgroundColor: '#f5f5f5',
    flex: 1,
  },
  dateItem: {
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 20,
    marginHorizontal: 4,
    minWidth: 80,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  dateSelector: {
    backgroundColor: 'white',
    borderBottomColor: '#e0e0e0',
    borderBottomWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 16,
  },
  dateText: {
    color: '#666',
    fontSize: 14,
    fontWeight: '500',
  },
  deleteButton: {
    padding: 4,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptySubText: {
    color: '#ccc',
    fontSize: 14,
    marginTop: 4,
  },
  emptyText: {
    color: '#999',
    fontSize: 18,
    marginTop: 16,
  },
  header: {
    alignItems: 'center',
    backgroundColor: 'white',
    borderBottomColor: '#e0e0e0',
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
  },
  headerTitle: {
    color: '#333',
    fontSize: 24,
    fontWeight: 'bold',
  },
  input: {
    borderColor: '#ddd',
    borderRadius: 8,
    borderWidth: 1,
    fontSize: 16,
    marginBottom: 16,
    padding: 12,
  },
  listContainer: {
    padding: 20,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
  },
  modalContainer: {
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    flex: 1,
    justifyContent: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 12,
    maxHeight: '80%',
    padding: 20,
    width: '90%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  noteInput: {
    height: 80,
    textAlignVertical: 'top',
  },
  saveButton: {
    alignItems: 'center',
    backgroundColor: '#2196F3',
    borderRadius: 8,
    flex: 1,
    padding: 12,
  },
  saveButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  selectedDateItem: {
    backgroundColor: '#2196F3',
  },
  selectedDateText: {
    color: 'white',
  },
  typeIcon: {
    alignItems: 'center',
    borderRadius: 16,
    height: 32,
    justifyContent: 'center',
    width: 32,
  },
  typeLabel: {
    color: '#333',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  typeOption: {
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
    borderRadius: 20,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  typeOptionSelected: {
    backgroundColor: '#e3f2fd',
  },
  typeOptionText: {
    fontSize: 12,
    fontWeight: '500',
  },
  typeOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  typeSelector: {
    marginBottom: 16,
  },
});

export default ScheduleScreen;