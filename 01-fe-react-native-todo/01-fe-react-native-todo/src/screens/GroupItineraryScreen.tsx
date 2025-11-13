import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { groupService } from '../services/groupService';
import { GroupItinerary, ItineraryActivity, Group } from '../types/Group';

interface GroupItineraryScreenProps {
  route: {
    params: {
      groupId: string;
    };
  };
}

const GroupItineraryScreen: React.FC<GroupItineraryScreenProps> = ({ route }) => {
  const { groupId } = route.params;
  const { user } = useAuth();
  const [group, setGroup] = useState<Group | null>(null);
  const [itineraries, setItineraries] = useState<GroupItinerary[]>([]);
  const [selectedItinerary, setSelectedItinerary] = useState<GroupItinerary | null>(null);
  const [createItineraryModalVisible, setCreateItineraryModalVisible] = useState(false);
  const [addActivityModalVisible, setAddActivityModalVisible] = useState(false);
  const [itineraryDetailVisible, setItineraryDetailVisible] = useState(false);
  const [itineraryForm, setItineraryForm] = useState({
    title: '',
    description: '',
    startDate: '',
    endDate: ''
  });
  const [activityForm, setActivityForm] = useState({
    title: '',
    description: '',
    startTime: '',
    endTime: '',
    location: '',
    estimatedCost: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadItinerariesData();
  }, [groupId]);

  const loadItinerariesData = async () => {
    try {
      setLoading(true);
      const [groupData, itinerariesData] = await Promise.all([
        groupService.getGroupById(groupId),
        groupService.getGroupItineraries(groupId)
      ]);
      
      setGroup(groupData);
      setItineraries(itinerariesData);
    } catch (error) {
      console.error('Error loading itineraries data:', error);
      Alert.alert('Lỗi', 'Không thể tải dữ liệu lịch trình');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateItinerary = async () => {
    if (!itineraryForm.title.trim() || !itineraryForm.startDate || !itineraryForm.endDate) {
      Alert.alert('Lỗi', 'Vui lòng nhập đầy đủ thông tin bắt buộc');
      return;
    }

    if (!user) {
      Alert.alert('Lỗi', 'Bạn cần đăng nhập');
      return;
    }

    try {
      setLoading(true);
      await groupService.createItinerary({
        groupId,
        title: itineraryForm.title,
        description: itineraryForm.description,
        startDate: itineraryForm.startDate,
        endDate: itineraryForm.endDate,
        createdBy: user.id,
        status: 'draft'
      });

      setItineraryForm({
        title: '',
        description: '',
        startDate: '',
        endDate: ''
      });
      setCreateItineraryModalVisible(false);
      loadItinerariesData();
      
      Alert.alert('Thành công', 'Đã tạo lịch trình mới!');
    } catch (error: any) {
      Alert.alert('Lỗi', error.message || 'Không thể tạo lịch trình');
    } finally {
      setLoading(false);
    }
  };

  const handleAddActivity = async () => {
    if (!activityForm.title.trim() || !activityForm.startTime || !selectedItinerary) {
      Alert.alert('Lỗi', 'Vui lòng nhập đầy đủ thông tin bắt buộc');
      return;
    }

    try {
      setLoading(true);
      
      // This would typically be an API call to add activity to itinerary
      // For now, we'll simulate it by updating local state
      const newActivity: ItineraryActivity = {
        id: Date.now().toString(),
        itineraryId: selectedItinerary.id,
        title: activityForm.title,
        description: activityForm.description,
        startTime: activityForm.startTime,
        endTime: activityForm.endTime,
        location: activityForm.location,
        estimatedCost: activityForm.estimatedCost ? parseFloat(activityForm.estimatedCost) : undefined,
        status: 'planned'
      };

      const updatedItineraries = itineraries.map(itinerary => {
        if (itinerary.id === selectedItinerary.id) {
          return {
            ...itinerary,
            activities: [...itinerary.activities, newActivity]
          };
        }
        return itinerary;
      });

      setItineraries(updatedItineraries);
      setSelectedItinerary({
        ...selectedItinerary,
        activities: [...selectedItinerary.activities, newActivity]
      });

      setActivityForm({
        title: '',
        description: '',
        startTime: '',
        endTime: '',
        location: '',
        estimatedCost: ''
      });
      setAddActivityModalVisible(false);
      
      Alert.alert('Thành công', 'Đã thêm hoạt động!');
    } catch (error: any) {
      Alert.alert('Lỗi', error.message || 'Không thể thêm hoạt động');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return '#9E9E9E';
      case 'confirmed': return '#2196F3';
      case 'completed': return '#4CAF50';
      case 'cancelled': return '#F44336';
      default: return '#9E9E9E';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'draft': return 'Nháp';
      case 'confirmed': return 'Đã xác nhận';
      case 'completed': return 'Hoàn thành';
      case 'cancelled': return 'Hủy bỏ';
      default: return 'Không xác định';
    }
  };

  const getActivityStatusIcon = (status: string) => {
    switch (status) {
      case 'planned': return 'time-outline';
      case 'in-progress': return 'play-circle';
      case 'completed': return 'checkmark-circle';
      case 'cancelled': return 'close-circle';
      default: return 'time-outline';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  };

  const openItineraryDetail = (itinerary: GroupItinerary) => {
    setSelectedItinerary(itinerary);
    setItineraryDetailVisible(true);
  };

  const renderItineraryItem = ({ item }: { item: GroupItinerary }) => {
    const totalEstimatedCost = item.activities.reduce(
      (sum, activity) => sum + (activity.estimatedCost || 0), 
      0
    );

    return (
      <TouchableOpacity 
        style={styles.itineraryCard}
        onPress={() => openItineraryDetail(item)}
      >
        <View style={styles.itineraryHeader}>
          <View style={styles.itineraryInfo}>
            <Text style={styles.itineraryTitle}>{item.title}</Text>
            <Text style={styles.itineraryDate}>
              {new Date(item.startDate).toLocaleDateString('vi-VN')} - {new Date(item.endDate).toLocaleDateString('vi-VN')}
            </Text>
            {item.description && (
              <Text style={styles.itineraryDescription}>{item.description}</Text>
            )}
          </View>
          
          <View style={styles.itineraryStatus}>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
              <Text style={styles.statusText}>{getStatusText(item.status)}</Text>
            </View>
          </View>
        </View>

        <View style={styles.itinerarySummary}>
          <View style={styles.summaryItem}>
            <Ionicons name="list" size={16} color="#666" />
            <Text style={styles.summaryText}>{item.activities.length} hoạt động</Text>
          </View>
          
          {totalEstimatedCost > 0 && (
            <View style={styles.summaryItem}>
              <Ionicons name="wallet" size={16} color="#666" />
              <Text style={styles.summaryText}>{formatCurrency(totalEstimatedCost)}</Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const renderActivityItem = ({ item }: { item: ItineraryActivity }) => (
    <View style={styles.activityCard}>
      <View style={styles.activityHeader}>
        <Ionicons 
          name={getActivityStatusIcon(item.status) as any}
          size={20} 
          color={getStatusColor(item.status)} 
        />
        <View style={styles.activityInfo}>
          <Text style={styles.activityTitle}>{item.title}</Text>
          <Text style={styles.activityTime}>
            {item.startTime}{item.endTime ? ` - ${item.endTime}` : ''}
          </Text>
          {item.location && (
            <View style={styles.activityLocation}>
              <Ionicons name="location" size={14} color="#666" />
              <Text style={styles.locationText}>{item.location}</Text>
            </View>
          )}
          {item.description && (
            <Text style={styles.activityDescription}>{item.description}</Text>
          )}
        </View>
        
        {item.estimatedCost && (
          <Text style={styles.activityCost}>
            {formatCurrency(item.estimatedCost)}
          </Text>
        )}
      </View>
    </View>
  );

  if (!group) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Đang tải...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Lịch trình - {group.name}</Text>
        <TouchableOpacity 
          style={styles.createButton}
          onPress={() => setCreateItineraryModalVisible(true)}
        >
          <Ionicons name="add" size={24} color="#2196F3" />
        </TouchableOpacity>
      </View>

      {/* Itineraries List */}
      <FlatList
        data={itineraries.sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())}
        keyExtractor={(item) => item.id}
        renderItem={renderItineraryItem}
        contentContainerStyle={styles.itinerariesList}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="calendar-outline" size={60} color="#ccc" />
            <Text style={styles.emptyStateText}>Chưa có lịch trình nào</Text>
            <Text style={styles.emptyStateSubtext}>Tạo lịch trình đầu tiên cho nhóm</Text>
          </View>
        }
      />

      {/* Itinerary Detail Modal */}
      <Modal
        visible={itineraryDetailVisible}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setItineraryDetailVisible(false)}
      >
        {selectedItinerary && (
          <View style={styles.detailContainer}>
            {/* Header */}
            <View style={styles.detailHeader}>
              <TouchableOpacity onPress={() => setItineraryDetailVisible(false)}>
                <Ionicons name="arrow-back" size={24} color="#333" />
              </TouchableOpacity>
              <View style={styles.detailHeaderInfo}>
                <Text style={styles.detailTitle}>{selectedItinerary.title}</Text>
                <Text style={styles.detailDate}>
                  {new Date(selectedItinerary.startDate).toLocaleDateString('vi-VN')} - {new Date(selectedItinerary.endDate).toLocaleDateString('vi-VN')}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setAddActivityModalVisible(true)}>
                <Ionicons name="add-circle" size={24} color="#2196F3" />
              </TouchableOpacity>
            </View>

            {/* Activities */}
            <View style={styles.activitiesSection}>
              <Text style={styles.sectionTitle}>Hoạt động ({selectedItinerary.activities.length})</Text>
              <FlatList
                data={selectedItinerary.activities.sort((a, b) => a.startTime.localeCompare(b.startTime))}
                keyExtractor={(item) => item.id}
                renderItem={renderActivityItem}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                  <View style={styles.emptyActivities}>
                    <Ionicons name="list-outline" size={40} color="#ccc" />
                    <Text style={styles.emptyActivitiesText}>Chưa có hoạt động nào</Text>
                    <TouchableOpacity 
                      style={styles.addFirstActivityButton}
                      onPress={() => setAddActivityModalVisible(true)}
                    >
                      <Text style={styles.addFirstActivityText}>Thêm hoạt động đầu tiên</Text>
                    </TouchableOpacity>
                  </View>
                }
              />
            </View>
          </View>
        )}
      </Modal>

      {/* Create Itinerary Modal */}
      <Modal
        visible={createItineraryModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setCreateItineraryModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Tạo lịch trình mới</Text>
              <TouchableOpacity onPress={() => setCreateItineraryModalVisible(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalContent}>
              {/* Title */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Tiêu đề *</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Tên lịch trình..."
                  value={itineraryForm.title}
                  onChangeText={(text) => setItineraryForm(prev => ({ ...prev, title: text }))}
                />
              </View>

              {/* Description */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Mô tả</Text>
                <TextInput
                  style={[styles.textInput, styles.textArea]}
                  placeholder="Mô tả lịch trình..."
                  value={itineraryForm.description}
                  onChangeText={(text) => setItineraryForm(prev => ({ ...prev, description: text }))}
                  multiline
                  numberOfLines={3}
                />
              </View>

              {/* Start Date */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Ngày bắt đầu *</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="YYYY-MM-DD"
                  value={itineraryForm.startDate}
                  onChangeText={(text) => setItineraryForm(prev => ({ ...prev, startDate: text }))}
                />
              </View>

              {/* End Date */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Ngày kết thúc *</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="YYYY-MM-DD"
                  value={itineraryForm.endDate}
                  onChangeText={(text) => setItineraryForm(prev => ({ ...prev, endDate: text }))}
                />
              </View>

              {/* Actions */}
              <View style={styles.modalActions}>
                <TouchableOpacity 
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => setCreateItineraryModalVisible(false)}
                >
                  <Text style={styles.cancelButtonText}>Hủy</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[styles.modalButton, styles.createButtonModal]}
                  onPress={handleCreateItinerary}
                  disabled={loading}
                >
                  <Text style={styles.createButtonText}>
                    {loading ? 'Đang tạo...' : 'Tạo'}
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Add Activity Modal */}
      <Modal
        visible={addActivityModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setAddActivityModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Thêm hoạt động</Text>
              <TouchableOpacity onPress={() => setAddActivityModalVisible(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalContent}>
              {/* Title */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Tên hoạt động *</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Tên hoạt động..."
                  value={activityForm.title}
                  onChangeText={(text) => setActivityForm(prev => ({ ...prev, title: text }))}
                />
              </View>

              {/* Description */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Mô tả</Text>
                <TextInput
                  style={[styles.textInput, styles.textArea]}
                  placeholder="Mô tả hoạt động..."
                  value={activityForm.description}
                  onChangeText={(text) => setActivityForm(prev => ({ ...prev, description: text }))}
                  multiline
                  numberOfLines={3}
                />
              </View>

              {/* Start Time */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Thời gian bắt đầu *</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="HH:MM"
                  value={activityForm.startTime}
                  onChangeText={(text) => setActivityForm(prev => ({ ...prev, startTime: text }))}
                />
              </View>

              {/* End Time */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Thời gian kết thúc</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="HH:MM"
                  value={activityForm.endTime}
                  onChangeText={(text) => setActivityForm(prev => ({ ...prev, endTime: text }))}
                />
              </View>

              {/* Location */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Địa điểm</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Địa điểm..."
                  value={activityForm.location}
                  onChangeText={(text) => setActivityForm(prev => ({ ...prev, location: text }))}
                />
              </View>

              {/* Estimated Cost */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Chi phí dự kiến (VND)</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="0"
                  value={activityForm.estimatedCost}
                  onChangeText={(text) => setActivityForm(prev => ({ ...prev, estimatedCost: text }))}
                  keyboardType="numeric"
                />
              </View>

              {/* Actions */}
              <View style={styles.modalActions}>
                <TouchableOpacity 
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => setAddActivityModalVisible(false)}
                >
                  <Text style={styles.cancelButtonText}>Hủy</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[styles.modalButton, styles.createButtonModal]}
                  onPress={handleAddActivity}
                  disabled={loading}
                >
                  <Text style={styles.createButtonText}>
                    {loading ? 'Đang thêm...' : 'Thêm'}
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  activitiesSection: {
    flex: 1,
    padding: 20,
  },
  activityCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    elevation: 1,
    marginBottom: 8,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  activityCost: {
    color: '#2196F3',
    fontSize: 14,
    fontWeight: '600',
  },
  activityDescription: {
    color: '#666',
    fontSize: 14,
    lineHeight: 18,
    marginTop: 8,
  },
  activityHeader: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 12,
  },
  activityInfo: {
    flex: 1,
  },
  activityLocation: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
    marginTop: 4,
  },
  activityTime: {
    color: '#666',
    fontSize: 14,
    marginTop: 2,
  },
  activityTitle: {
    color: '#333',
    fontSize: 16,
    fontWeight: '500',
  },
  addFirstActivityButton: {
    backgroundColor: '#2196F3',
    borderRadius: 20,
    marginTop: 16,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  addFirstActivityText: {
    color: '#fff',
    fontWeight: '500',
  },
  cancelButton: {
    backgroundColor: '#f0f0f0',
  },
  cancelButtonText: {
    color: '#666',
    fontWeight: '500',
  },
  container: {
    backgroundColor: '#f8f9fa',
    flex: 1,
  },
  createButton: {
    padding: 8,
  },
  createButtonModal: {
    backgroundColor: '#2196F3',
  },
  createButtonText: {
    color: '#fff',
    fontWeight: '500',
  },
  detailContainer: {
    backgroundColor: '#f8f9fa',
    flex: 1,
  },
  detailDate: {
    color: '#666',
    fontSize: 14,
    marginTop: 4,
  },
  detailHeader: {
    alignItems: 'center',
    backgroundColor: '#fff',
    borderBottomColor: '#eee',
    borderBottomWidth: 1,
    flexDirection: 'row',
    padding: 20,
  },
  detailHeaderInfo: {
    flex: 1,
    marginLeft: 16,
  },
  detailTitle: {
    color: '#333',
    fontSize: 18,
    fontWeight: '600',
  },
  emptyActivities: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyActivitiesText: {
    color: '#666',
    fontSize: 16,
    marginTop: 12,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyStateSubtext: {
    color: '#999',
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  emptyStateText: {
    color: '#666',
    fontSize: 18,
    marginTop: 16,
  },
  header: {
    alignItems: 'center',
    backgroundColor: '#fff',
    borderBottomColor: '#eee',
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
  },
  headerTitle: {
    color: '#333',
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    color: '#333',
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 6,
  },
  itinerariesList: {
    padding: 20,
  },
  itineraryCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    elevation: 2,
    marginBottom: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  itineraryDate: {
    color: '#666',
    fontSize: 14,
    marginTop: 4,
  },
  itineraryDescription: {
    color: '#666',
    fontSize: 14,
    lineHeight: 20,
    marginTop: 8,
  },
  itineraryHeader: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  itineraryInfo: {
    flex: 1,
    marginRight: 12,
  },
  itineraryStatus: {
    alignItems: 'flex-end',
  },
  itinerarySummary: {
    flexDirection: 'row',
    gap: 16,
  },
  itineraryTitle: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
  },
  loadingContainer: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  locationText: {
    color: '#666',
    fontSize: 12,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  modalButton: {
    alignItems: 'center',
    borderRadius: 8,
    flex: 1,
    paddingVertical: 12,
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    maxHeight: '80%',
    maxWidth: 400,
    width: '90%',
  },
  modalContent: {
    padding: 20,
  },
  modalHeader: {
    alignItems: 'center',
    borderBottomColor: '#eee',
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
  },
  modalOverlay: {
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    flex: 1,
    justifyContent: 'center',
  },
  modalTitle: {
    color: '#333',
    fontSize: 18,
    fontWeight: '600',
  },
  sectionTitle: {
    color: '#333',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 15,
  },
  statusBadge: {
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
  summaryItem: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
  },
  summaryText: {
    color: '#666',
    fontSize: 12,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  textInput: {
    borderColor: '#ddd',
    borderRadius: 8,
    borderWidth: 1,
    color: '#333',
    fontSize: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
});

export default GroupItineraryScreen;