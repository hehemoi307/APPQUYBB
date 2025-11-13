import React, { useState, useRef } from 'react';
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
  Platform,
  Image,
  RefreshControl,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
// DateTimePicker removed - using built-in components
import { useAuth } from '../contexts/AuthContext';
import { ImageService } from '../services/imageService';

// Import screens for additional features
import WeatherScreen from './WeatherScreen';
import ExpenseScreen from './ExpenseScreen';
import MediaManagerScreen from './MediaManagerScreen';
import ToastService from '../services/ToastService';
import { TripCardSkeleton, LoadingOverlay } from '../components/SkeletonComponents';
import AnimationService from '../services/AnimationService';
import { Trip } from '../types';
import TripSyncService from '../services/tripSyncService';
import NotesTable from '../components/NotesTableSimple';

const TripsScreen: React.FC = () => {
  const { user, isAuthenticated, isAdmin } = useAuth();
  const [trips, setTrips] = useState<Trip[]>([
    {
      id: '1',
      title: 'Chuyến đi Đà Nẵng',
      destination: 'Đà Nẵng, Việt Nam',
      startDate: '2025-10-15',
      endDate: '2025-10-20',
      budget: 5000000,
      status: 'upcoming',
      images: [],
      createdBy: 'admin',
      createdAt: new Date('2025-01-01T00:00:00Z'),
      updatedAt: new Date('2025-01-01T00:00:00Z'),
    },
    {
      id: '2',
      title: 'Khám phá Sài Gòn',
      destination: 'TP. Hồ Chí Minh',
      startDate: '2025-09-20',
      endDate: '2025-09-25',
      budget: 3000000,
      status: 'completed',
      images: [],
      createdBy: 'user1',
      createdAt: new Date('2025-01-02T00:00:00Z'),
      updatedAt: new Date('2025-01-02T00:00:00Z'),
    },
  ]);

  const [modalVisible, setModalVisible] = useState(false);
  const [tripDetailModalVisible, setTripDetailModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);
  const [editingTrip, setEditingTrip] = useState<Trip | null>(null);

  // Additional screen states
  const [showWeatherScreen, setShowWeatherScreen] = useState(false);
  const [showExpenseScreen, setShowExpenseScreen] = useState(false);
  const [showMediaScreen, setShowMediaScreen] = useState(false);
  const [showNotesTable, setShowNotesTable] = useState(false);
  const [newTrip, setNewTrip] = useState({
    title: '',
    destination: '',
    startDate: new Date(),
    endDate: new Date(),
    budget: '',
    images: [] as string[],
  });
  const [editTrip, setEditTrip] = useState({
    title: '',
    destination: '',
    startDate: new Date(),
    endDate: new Date(),
    budget: '',
    images: [] as string[],
  });
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const [showEditStartDatePicker, setShowEditStartDatePicker] = useState(false);
  const [showEditEndDatePicker, setShowEditEndDatePicker] = useState(false);

  // Search and Filter states
  const [searchText, setSearchText] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<
    'all' | 'upcoming' | 'ongoing' | 'completed'
  >('all');
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showQuickActions, setShowQuickActions] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'budget' | 'photos' | 'notes'>(
    'overview',
  );
  const [isLoading, setIsLoading] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const addTrip = async () => {
    if (!isAuthenticated) {
      Alert.alert('Lỗi', 'Vui lòng đăng nhập để thêm chuyến đi');
      return;
    }

    if (!newTrip.title || !newTrip.destination || !newTrip.budget) {
      Alert.alert('Lỗi', 'Vui lòng điền đầy đủ thông tin');
      return;
    }

    // Prepare payload for backend
    const payload = {
      name: newTrip.title,
      destination: newTrip.destination,
      startDate: newTrip.startDate.toISOString().split('T')[0],
      endDate: newTrip.endDate.toISOString().split('T')[0],
      budget: parseInt(newTrip.budget) || 0,
      // try to provide numeric user id if available (DEMO ids are numeric strings)
      createdByUserID: user?.id ? parseInt(user.id as any) : undefined,
    };

    try {
      // detect host for emulator vs simulator/device
      const host = Platform.OS === 'android' ? 'http://10.0.2.2:3000' : 'http://localhost:3000';
      const resp = await fetch(`${host}/api/trips`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (resp.ok) {
        const created = await resp.json();
        const tripFromServer: Trip = {
          id: (created.TripID || created.tripId || Date.now()).toString(),
          title: created.Name || created.name || newTrip.title,
          destination: created.Destination || created.destination || newTrip.destination,
          startDate: payload.startDate,
          endDate: payload.endDate,
          budget: payload.budget,
          status: 'upcoming',
          images: newTrip.images,
          createdBy: user?.username,
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        setTrips((prev) => [...prev, tripFromServer]);
        setNewTrip({
          title: '',
          destination: '',
          startDate: new Date(),
          endDate: new Date(),
          budget: '',
          images: [],
        });
        setModalVisible(false);
        ToastService.success('Đã lưu chuyến đi lên server!');
        return;
      }

      // If server returned non-OK, fall back to local
      const errText = await resp.text().catch(() => 'Unknown error');
      console.warn('Create trip server error:', resp.status, errText);
      ToastService.warning('Không lưu được lên server, đã lưu tạm trên thiết bị');
    } catch (err) {
      console.warn('Create trip network error:', err);
      ToastService.warning('Không kết nối được server, đã lưu tạm trên thiết bị');
    }

    // Fallback: keep local only so UI remains functional
    const trip: Trip = {
      id: Date.now().toString(),
      title: newTrip.title,
      destination: newTrip.destination,
      startDate: newTrip.startDate.toISOString().split('T')[0],
      endDate: newTrip.endDate.toISOString().split('T')[0],
      budget: parseInt(newTrip.budget) || 0,
      status: 'upcoming',
      images: newTrip.images,
      createdBy: user?.username,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    setTrips([...trips, trip]);
    // Persist pending trip so we can sync later
    try {
      TripSyncService.savePendingTrip({
        id: trip.id,
        name: trip.title,
        destination: trip.destination,
        startDate: trip.startDate,
        endDate: trip.endDate,
        budget: trip.budget,
        images: trip.images,
        createdByUserID: user?.id,
        createdAt: trip.createdAt?.toISOString?.() || new Date().toISOString(),
      });
      // Try an immediate sync in background (best-effort)
      TripSyncService.syncPendingTrips().then((results) => {
        const ok = results.filter((r) => r.success).length;
        if (ok > 0) ToastService.success(`Đã đồng bộ ${ok} chuyến đi đang chờ`);
      });
    } catch (err) {
      console.warn('Failed to save pending trip', err);
    }
    setNewTrip({
      title: '',
      destination: '',
      startDate: new Date(),
      endDate: new Date(),
      budget: '',
      images: [],
    });
    setModalVisible(false);
    ToastService.success('Đã thêm chuyến đi mới (offline)');
  };

  const deleteTrip = (trip: Trip) => {
    if (!canDeleteTrip(trip)) {
      Alert.alert('Lỗi', 'Bạn không có quyền xóa chuyến đi này');
      return;
    }

    Alert.alert('Xác nhận xóa', 'Bạn có chắc chắn muốn xóa chuyến đi này?', [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: () => setTrips(trips.filter((t) => t.id !== trip.id)),
      },
    ]);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'upcoming':
        return '#2196F3';
      case 'ongoing':
        return '#4CAF50';
      case 'completed':
        return '#9E9E9E';
      default:
        return '#9E9E9E';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'upcoming':
        return 'Sắp tới';
      case 'ongoing':
        return 'Đang diễn ra';
      case 'completed':
        return 'Đã hoàn thành';
      default:
        return 'Không xác định';
    }
  };

  // Kiểm tra quyền edit/delete
  const canEditTrip = (trip: Trip): boolean => {
    if (!isAuthenticated) return false;
    if (isAdmin()) return true;
    return trip.createdBy === user?.username;
  };

  const canDeleteTrip = (trip: Trip): boolean => {
    if (!isAuthenticated) return false;
    return isAdmin(); // Chỉ admin mới được xóa
  };

  // Thêm ảnh vào chuyến đi
  const handleAddImage = () => {
    ImageService.showImagePickerOptions(
      async () => {
        const image = await ImageService.takePhoto();
        if (image) {
          setNewTrip((prev) => ({
            ...prev,
            images: [...prev.images, image.uri],
          }));
        }
      },
      async () => {
        const image = await ImageService.pickImage();
        if (image) {
          setNewTrip((prev) => ({
            ...prev,
            images: [...prev.images, image.uri],
          }));
        }
      },
    );
  };

  // Xóa ảnh khỏi chuyến đi
  const handleRemoveImage = (imageUri: string) => {
    setNewTrip((prev) => ({
      ...prev,
      images: prev.images.filter((uri) => uri !== imageUri),
    }));
  };

  const onStartDateChange = (event: any, selectedDate?: Date) => {
    setShowStartDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setNewTrip({ ...newTrip, startDate: selectedDate });
    }
  };

  const onEndDateChange = (event: any, selectedDate?: Date) => {
    setShowEndDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setNewTrip({ ...newTrip, endDate: selectedDate });
    }
  };

  // Date pickers for edit modal
  const onEditStartDateChange = (event: any, selectedDate?: Date) => {
    setShowEditStartDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setEditTrip({ ...editTrip, startDate: selectedDate });
    }
  };

  const onEditEndDateChange = (event: any, selectedDate?: Date) => {
    setShowEditEndDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setEditTrip({ ...editTrip, endDate: selectedDate });
    }
  };

  // Edit trip image functions
  const handleEditAddImage = () => {
    ImageService.showImagePickerOptions(
      async () => {
        const image = await ImageService.takePhoto();
        if (image) {
          setEditTrip((prev) => ({
            ...prev,
            images: [...prev.images, image.uri],
          }));
        }
      },
      async () => {
        const image = await ImageService.pickImage();
        if (image) {
          setEditTrip((prev) => ({
            ...prev,
            images: [...prev.images, image.uri],
          }));
        }
      },
    );
  };

  const handleEditRemoveImage = (imageUri: string) => {
    setEditTrip((prev) => ({
      ...prev,
      images: prev.images.filter((uri) => uri !== imageUri),
    }));
  };

  const formatDate = (date: Date): string => {
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const openTripDetail = (trip: Trip) => {
    setSelectedTrip(trip);
    setTripDetailModalVisible(true);
  };

  const openEditModal = (trip: Trip) => {
    setEditingTrip(trip);
    setEditTrip({
      title: trip.title,
      destination: trip.destination,
      startDate: new Date(trip.startDate),
      endDate: new Date(trip.endDate),
      budget: trip.budget.toString(),
      images: trip.images ? [...trip.images] : [],
    });
    setEditModalVisible(true);
  };

  const saveEditTrip = () => {
    if (!editingTrip) return;

    if (!editTrip.title || !editTrip.destination || !editTrip.budget) {
      Alert.alert('Lỗi', 'Vui lòng điền đầy đủ thông tin');
      return;
    }

    const updatedTrip: Trip = {
      ...editingTrip,
      title: editTrip.title,
      destination: editTrip.destination,
      startDate: editTrip.startDate.toISOString().split('T')[0],
      endDate: editTrip.endDate.toISOString().split('T')[0],
      budget: parseInt(editTrip.budget) || 0,
      images: editTrip.images,
      updatedAt: new Date(),
    };

    setTrips(trips.map((trip) => (trip.id === editingTrip.id ? updatedTrip : trip)));

    setEditModalVisible(false);
    setEditingTrip(null);
    ToastService.success('Đã cập nhật thông tin chuyến đi!');
  };

  const completeTrip = (trip: Trip) => {
    Alert.alert(
      'Hoàn thành chuyến đi',
      'Bạn có chắc chắn muốn đánh dấu chuyến đi này là đã hoàn thành?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Hoàn thành',
          onPress: () => {
            const updatedTrip: Trip = {
              ...trip,
              status: 'completed',
              updatedAt: new Date(),
            };

            setTrips(trips.map((t) => (t.id === trip.id ? updatedTrip : t)));

            setTripDetailModalVisible(false);
            ToastService.success('Chuyến đi đã được đánh dấu hoàn thành!');
          },
        },
      ],
    );
  };

  // Filter and Search Logic
  const getFilteredTrips = () => {
    let filtered = trips;

    // Apply status filter
    if (selectedFilter !== 'all') {
      filtered = filtered.filter((trip) => trip.status === selectedFilter);
    }

    // Apply search filter
    if (searchText.trim()) {
      const searchLower = searchText.toLowerCase().trim();
      filtered = filtered.filter(
        (trip) =>
          trip.title.toLowerCase().includes(searchLower) ||
          trip.destination.toLowerCase().includes(searchLower),
      );
    }

    return filtered;
  };

  const getFilterCount = (status: string) => {
    if (status === 'all') return trips.length;
    return trips.filter((trip) => trip.status === status).length;
  };

  const onRefresh = async () => {
    setRefreshing(true);
    // Simulate API call
    setTimeout(() => {
      setRefreshing(false);
      Alert.alert('Thành công', 'Đã cập nhật danh sách chuyến đi!');
    }, 1000);
  };

  const renderTrip = ({ item }: { item: Trip }) => (
    <View style={styles.tripContainer}>
      <TouchableOpacity
        onPress={() => openTripDetail(item)}
        onLongPress={() => setShowQuickActions(showQuickActions === item.id ? null : item.id)}
      >
        <View style={[styles.tripCard, item.status === 'completed' && styles.completedTripCard]}>
          <View style={styles.tripHeader}>
            <View style={styles.tripTitleContainer}>
              <Text style={styles.tripTitle}>{item.title}</Text>
              {item.createdBy && <Text style={styles.createdBy}>Tạo bởi: {item.createdBy}</Text>}
            </View>

            <View style={styles.tripActions}>
              {canEditTrip(item) && item.status !== 'completed' && (
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={(e) => {
                    e.stopPropagation();
                    openEditModal(item);
                  }}
                >
                  <Ionicons name="pencil-outline" size={20} color="#2196F3" />
                </TouchableOpacity>
              )}
              {canDeleteTrip(item) && (
                <TouchableOpacity style={styles.actionButton} onPress={() => deleteTrip(item)}>
                  <Ionicons name="trash-outline" size={20} color="#FF5722" />
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Images */}
          {item.images && item.images.length > 0 && (
            <View style={styles.tripImages}>
              <FlatList
                horizontal
                data={item.images}
                keyExtractor={(uri, index) => `${item.id}-image-${index}`}
                renderItem={({ item: imageUri }) => (
                  <Image source={{ uri: imageUri }} style={styles.tripImage} />
                )}
                showsHorizontalScrollIndicator={false}
              />
            </View>
          )}

          <View style={styles.tripInfo}>
            <View style={styles.infoRow}>
              <Ionicons name="location-outline" size={16} color="#666" />
              <Text style={styles.infoText}>{item.destination}</Text>
            </View>

            <View style={styles.infoRow}>
              <Ionicons name="calendar-outline" size={16} color="#666" />
              <Text style={styles.infoText}>
                {item.startDate} - {item.endDate}
              </Text>
            </View>

            <View style={styles.infoRow}>
              <Ionicons name="wallet-outline" size={16} color="#666" />
              <Text style={styles.infoText}>{item.budget.toLocaleString()} VND</Text>
            </View>

            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
              <Text style={styles.statusText}>{getStatusText(item.status)}</Text>
            </View>
          </View>

          {/* Completed Trip Overlay */}
          {item.status === 'completed' && (
            <View style={styles.completedOverlay}>
              <Ionicons name="checkmark-circle" size={48} color="#4CAF50" />
              <Text style={styles.completedText}>Đã hoàn thành</Text>
            </View>
          )}
        </View>
      </TouchableOpacity>

      {/* Quick Actions */}
      {showQuickActions === item.id && (
        <View style={styles.quickActionsContainer}>
          {item.status !== 'completed' && canEditTrip(item) && (
            <TouchableOpacity
              style={styles.quickActionButton}
              onPress={() => {
                setShowQuickActions(null);
                completeTrip(item);
              }}
            >
              <Ionicons name="checkmark-circle" size={20} color="white" />
              <Text style={styles.quickActionText}>Hoàn thành</Text>
            </TouchableOpacity>
          )}

          {canEditTrip(item) && item.status !== 'completed' && (
            <TouchableOpacity
              style={[styles.quickActionButton, { backgroundColor: '#2196F3' }]}
              onPress={() => {
                setShowQuickActions(null);
                openEditModal(item);
              }}
            >
              <Ionicons name="pencil" size={20} color="white" />
              <Text style={styles.quickActionText}>Sửa</Text>
            </TouchableOpacity>
          )}

          {canDeleteTrip(item) && (
            <TouchableOpacity
              style={[styles.quickActionButton, { backgroundColor: '#FF5722' }]}
              onPress={() => {
                setShowQuickActions(null);
                deleteTrip(item);
              }}
            >
              <Ionicons name="trash" size={20} color="white" />
              <Text style={styles.quickActionText}>Xóa</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Chuyến đi của tôi</Text>
        {isAuthenticated && (
          <TouchableOpacity style={styles.addButton} onPress={() => setModalVisible(true)}>
            <Ionicons name="add" size={24} color="white" />
          </TouchableOpacity>
        )}
      </View>

      {/* Search and Filter Section */}
      <View style={styles.searchFilterContainer}>
        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Tìm chuyến đi..."
            value={searchText}
            onChangeText={setSearchText}
          />
          {searchText.length > 0 && (
            <TouchableOpacity onPress={() => setSearchText('')}>
              <Ionicons name="close-circle" size={20} color="#666" />
            </TouchableOpacity>
          )}
        </View>

        {/* Filter Button */}
        <TouchableOpacity style={styles.filterButton} onPress={() => setShowFilterModal(true)}>
          <Ionicons name="filter" size={20} color="#2196F3" />
          <Text style={styles.filterButtonText}>Lọc</Text>
          {selectedFilter !== 'all' && <View style={styles.filterDot} />}
        </TouchableOpacity>
      </View>

      {/* Filter Status Bar */}
      <View style={styles.filterStatusBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {[
            { key: 'all', label: 'Tất cả', count: getFilterCount('all') },
            { key: 'upcoming', label: 'Sắp tới', count: getFilterCount('upcoming') },
            { key: 'ongoing', label: 'Đang diễn ra', count: getFilterCount('ongoing') },
            { key: 'completed', label: 'Hoàn thành', count: getFilterCount('completed') },
          ].map((filter) => (
            <TouchableOpacity
              key={filter.key}
              style={[styles.filterChip, selectedFilter === filter.key && styles.activeFilterChip]}
              onPress={() => setSelectedFilter(filter.key as any)}
            >
              <Text
                style={[
                  styles.filterChipText,
                  selectedFilter === filter.key && styles.activeFilterChipText,
                ]}
              >
                {filter.label} ({filter.count})
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={getFilteredTrips()}
        renderItem={renderTrip}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#2196F3']}
            tintColor="#2196F3"
          />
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
            <Text style={styles.modalTitle}>Thêm chuyến đi mới</Text>

            <TextInput
              style={styles.input}
              placeholder="Tên chuyến đi"
              value={newTrip.title}
              onChangeText={(text) => setNewTrip({ ...newTrip, title: text })}
            />

            <TextInput
              style={styles.input}
              placeholder="Điểm đến"
              value={newTrip.destination}
              onChangeText={(text) => setNewTrip({ ...newTrip, destination: text })}
            />

            <TouchableOpacity style={styles.dateInput} onPress={() => setShowStartDatePicker(true)}>
              <Ionicons name="calendar-outline" size={20} color="#666" />
              <Text style={styles.dateText}>Ngày bắt đầu: {formatDate(newTrip.startDate)}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.dateInput} onPress={() => setShowEndDatePicker(true)}>
              <Ionicons name="calendar-outline" size={20} color="#666" />
              <Text style={styles.dateText}>Ngày kết thúc: {formatDate(newTrip.endDate)}</Text>
            </TouchableOpacity>

            {/* Date pickers temporarily disabled - using text input dates */}
            {/* {showStartDatePicker && (
              <DateTimePicker
                value={newTrip.startDate}
                mode="date"
                display="default"
                onChange={onStartDateChange}
                minimumDate={new Date()}
              />
            )}

            {showEndDatePicker && (
              <DateTimePicker
                value={newTrip.endDate}
                mode="date"
                display="default"
                onChange={onEndDateChange}
                minimumDate={newTrip.startDate}
              />
            )} */}

            <TextInput
              style={styles.input}
              placeholder="Ngân sách (VND)"
              value={newTrip.budget}
              onChangeText={(text) => setNewTrip({ ...newTrip, budget: text })}
              keyboardType="numeric"
            />

            {/* Image Upload Section */}
            <Text style={{ fontSize: 16, fontWeight: 'bold', marginBottom: 12 }}>
              Ảnh chuyến đi
            </Text>

            <View style={styles.imageContainer}>
              {newTrip.images.map((uri, index) => (
                <View key={index} style={styles.imageItem}>
                  <Image source={{ uri }} style={styles.selectedImage} />
                  <TouchableOpacity
                    style={styles.removeImageButton}
                    onPress={() => handleRemoveImage(uri)}
                  >
                    <Ionicons name="close" size={16} color="white" />
                  </TouchableOpacity>
                </View>
              ))}

              <TouchableOpacity style={styles.addImageButton} onPress={handleAddImage}>
                <Ionicons name="camera" size={32} color="#2196F3" />
                <Text style={{ color: '#2196F3', fontSize: 12, marginTop: 4 }}>Thêm ảnh</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.cancelButton} onPress={() => setModalVisible(false)}>
                <Text style={styles.cancelButtonText}>Hủy</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.saveButton} onPress={addTrip}>
                <Text style={styles.saveButtonText}>Lưu</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Trip Detail Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={tripDetailModalVisible}
        onRequestClose={() => setTripDetailModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.tripDetailModal}>
            <View style={styles.tripDetailHeader}>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setTripDetailModalVisible(false)}
              >
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
              <Text style={styles.tripDetailTitle}>Chi tiết chuyến đi</Text>
            </View>

            {selectedTrip && (
              <>
                <Text style={styles.tripDetailName}>{selectedTrip.title}</Text>

                {/* Tabs Navigation */}
                <View style={styles.tabsContainer}>
                  {[
                    { key: 'overview', icon: 'information-circle', label: 'Tổng quan' },
                    { key: 'budget', icon: 'wallet', label: 'Ngân sách' },
                    { key: 'photos', icon: 'camera', label: 'Hình ảnh' },
                    { key: 'notes', icon: 'document-text', label: 'Ghi chú' },
                  ].map((tab) => (
                    <TouchableOpacity
                      key={tab.key}
                      style={[styles.tab, activeTab === tab.key && styles.activeTab]}
                      onPress={() => setActiveTab(tab.key as any)}
                    >
                      <Ionicons
                        name={tab.icon as any}
                        size={20}
                        color={activeTab === tab.key ? '#2196F3' : '#666'}
                      />
                      <Text style={[styles.tabText, activeTab === tab.key && styles.activeTabText]}>
                        {tab.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <ScrollView style={styles.tripDetailContent}>
                  {/* Overview Tab */}
                  {activeTab === 'overview' && (
                    <View style={styles.tripDetailSection}>
                      <Text style={styles.sectionTitle}>Thông tin cơ bản</Text>

                      <View style={styles.detailRow}>
                        <Ionicons name="location" size={20} color="#2196F3" />
                        <View style={styles.detailTextContainer}>
                          <Text style={styles.detailLabel}>Điểm đến</Text>
                          <Text style={styles.detailValue}>{selectedTrip.destination}</Text>
                        </View>
                      </View>

                      <View style={styles.detailRow}>
                        <Ionicons name="calendar" size={20} color="#2196F3" />
                        <View style={styles.detailTextContainer}>
                          <Text style={styles.detailLabel}>Ngày khởi hành</Text>
                          <Text style={styles.detailValue}>{selectedTrip.startDate}</Text>
                        </View>
                      </View>

                      <View style={styles.detailRow}>
                        <Ionicons name="calendar-outline" size={20} color="#2196F3" />
                        <View style={styles.detailTextContainer}>
                          <Text style={styles.detailLabel}>Ngày kết thúc</Text>
                          <Text style={styles.detailValue}>{selectedTrip.endDate}</Text>
                        </View>
                      </View>

                      <View style={styles.detailRow}>
                        <Ionicons name="wallet" size={20} color="#2196F3" />
                        <View style={styles.detailTextContainer}>
                          <Text style={styles.detailLabel}>Ngân sách</Text>
                          <Text style={styles.detailValue}>
                            {selectedTrip.budget.toLocaleString()} VND
                          </Text>
                        </View>
                      </View>

                      <View style={styles.detailRow}>
                        <Ionicons name="information-circle" size={20} color="#2196F3" />
                        <View style={styles.detailTextContainer}>
                          <Text style={styles.detailLabel}>Trạng thái</Text>
                          <View
                            style={[
                              styles.statusBadgeDetail,
                              { backgroundColor: getStatusColor(selectedTrip.status) },
                            ]}
                          >
                            <Text style={styles.statusTextDetail}>
                              {getStatusText(selectedTrip.status)}
                            </Text>
                          </View>
                        </View>
                      </View>

                      <View style={styles.detailRow}>
                        <Ionicons name="person" size={20} color="#2196F3" />
                        <View style={styles.detailTextContainer}>
                          <Text style={styles.detailLabel}>Được tạo bởi</Text>
                          <Text style={styles.detailValue}>{selectedTrip.createdBy}</Text>
                        </View>
                      </View>

                      {/* Action Buttons */}
                      <View style={styles.actionButtonsContainer}>
                        <TouchableOpacity
                          style={styles.featureActionButton}
                          onPress={() => {
                            setShowWeatherScreen(true);
                          }}
                        >
                          <Ionicons name="cloud-outline" size={20} color="#fff" />
                          <Text style={styles.featureActionButtonText}>Xem thời tiết</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={[styles.featureActionButton, { backgroundColor: '#4CAF50' }]}
                          onPress={() => {
                            setShowNotesTable(true);
                          }}
                        >
                          <Ionicons name="document-text-outline" size={20} color="#fff" />
                          <Text style={styles.featureActionButtonText}>Ghi chú</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  )}

                  {/* Budget Tab */}
                  {activeTab === 'budget' && (
                    <View style={styles.tripDetailSection}>
                      <Text style={styles.sectionTitle}>Ngân sách chi tiết</Text>
                      <View style={styles.budgetCard}>
                        <Text style={styles.budgetTotal}>
                          Tổng ngân sách: {selectedTrip.budget.toLocaleString()} VND
                        </Text>
                        <View style={styles.budgetBreakdown}>
                          <Text style={styles.budgetItem}>🏨 Khách sạn: 40%</Text>
                          <Text style={styles.budgetItem}>🍽️ Ăn uống: 30%</Text>
                          <Text style={styles.budgetItem}>🚗 Di chuyển: 20%</Text>
                          <Text style={styles.budgetItem}>🎫 Vui chơi: 10%</Text>
                        </View>
                      </View>

                      {/* Budget Action Buttons */}
                      <View style={styles.actionButtonsContainer}>
                        <TouchableOpacity
                          style={styles.featureActionButton}
                          onPress={() => {
                            setShowExpenseScreen(true);
                          }}
                        >
                          <Ionicons name="wallet-outline" size={20} color="#fff" />
                          <Text style={styles.featureActionButtonText}>Quản lý chi tiêu</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  )}

                  {/* Photos Tab */}
                  {activeTab === 'photos' && (
                    <View style={styles.tripDetailSection}>
                      <Text style={styles.sectionTitle}>Hình ảnh chuyến đi</Text>
                      {selectedTrip.images && selectedTrip.images.length > 0 ? (
                        <View style={styles.photoGrid}>
                          {selectedTrip.images.map((image, index) => (
                            <Image key={index} source={{ uri: image }} style={styles.gridPhoto} />
                          ))}
                        </View>
                      ) : (
                        <Text style={styles.emptyText}>Chưa có hình ảnh nào</Text>
                      )}

                      {/* Media Action Button */}
                      <View style={styles.actionButtonsContainer}>
                        <TouchableOpacity
                          style={styles.featureActionButton}
                          onPress={() => {
                            setShowMediaScreen(true);
                          }}
                        >
                          <Ionicons name="camera-outline" size={20} color="#fff" />
                          <Text style={styles.featureActionButtonText}>Quản lý ảnh & video</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  )}

                  {/* Notes Tab */}
                  {activeTab === 'notes' && (
                    <View style={styles.tripDetailSection}>
                      <Text style={styles.sectionTitle}>Ghi chú</Text>
                      <View style={styles.notesContainer}>
                        <Text style={styles.noteItem}>📝 Cần mang theo hộ chiếu</Text>
                        <Text style={styles.noteItem}>🧳 Chuẩn bị quần áo mùa hè</Text>
                        <Text style={styles.noteItem}>💊 Thuốc cá nhân</Text>
                        <Text style={styles.noteItem}>📱 Sạc dự phòng</Text>
                      </View>
                    </View>
                  )}
                </ScrollView>

                {/* Action Buttons - Always visible */}
                <View style={styles.tripDetailActions}>
                  {selectedTrip.status !== 'completed' && canEditTrip(selectedTrip) && (
                    <TouchableOpacity
                      style={styles.completeTripButton}
                      onPress={() => completeTrip(selectedTrip)}
                    >
                      <Ionicons name="checkmark-circle" size={20} color="white" />
                      <Text style={styles.completeTripButtonText}>Hoàn thành</Text>
                    </TouchableOpacity>
                  )}

                  {canEditTrip(selectedTrip) && selectedTrip.status !== 'completed' && (
                    <TouchableOpacity
                      style={styles.editTripButton}
                      onPress={() => {
                        setTripDetailModalVisible(false);
                        openEditModal(selectedTrip);
                      }}
                    >
                      <Ionicons name="pencil" size={20} color="white" />
                      <Text style={styles.editTripButtonText}>Chỉnh sửa</Text>
                    </TouchableOpacity>
                  )}

                  {canDeleteTrip(selectedTrip) && (
                    <TouchableOpacity
                      style={styles.deleteTripButton}
                      onPress={() => {
                        setTripDetailModalVisible(false);
                        deleteTrip(selectedTrip);
                      }}
                    >
                      <Ionicons name="trash" size={20} color="white" />
                      <Text style={styles.deleteTripButtonText}>Xóa chuyến đi</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* Edit Trip Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={editModalVisible}
        onRequestClose={() => setEditModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Chỉnh sửa chuyến đi</Text>

            <TextInput
              style={styles.input}
              placeholder="Tên chuyến đi"
              value={editTrip.title}
              onChangeText={(text) => setEditTrip({ ...editTrip, title: text })}
            />

            <TextInput
              style={styles.input}
              placeholder="Điểm đến"
              value={editTrip.destination}
              onChangeText={(text) => setEditTrip({ ...editTrip, destination: text })}
            />

            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => setShowEditStartDatePicker(true)}
            >
              <Ionicons name="calendar-outline" size={20} color="#666" />
              <Text style={styles.dateButtonText}>
                Ngày bắt đầu: {formatDate(editTrip.startDate)}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => setShowEditEndDatePicker(true)}
            >
              <Ionicons name="calendar-outline" size={20} color="#666" />
              <Text style={styles.dateButtonText}>
                Ngày kết thúc: {formatDate(editTrip.endDate)}
              </Text>
            </TouchableOpacity>

            <TextInput
              style={styles.input}
              placeholder="Ngân sách (VND)"
              value={editTrip.budget}
              onChangeText={(text) => setEditTrip({ ...editTrip, budget: text })}
              keyboardType="numeric"
            />

            {/* Images Section */}
            <Text style={styles.sectionLabel}>Hình ảnh</Text>
            <View style={styles.imageContainer}>
              {editTrip.images.map((imageUri, index) => (
                <View key={index} style={styles.imageItem}>
                  <Image source={{ uri: imageUri }} style={styles.selectedImage} />
                  <TouchableOpacity
                    style={styles.removeImageButton}
                    onPress={() => handleEditRemoveImage(imageUri)}
                  >
                    <Ionicons name="close" size={16} color="white" />
                  </TouchableOpacity>
                </View>
              ))}

              <TouchableOpacity style={styles.addImageButton} onPress={handleEditAddImage}>
                <Ionicons name="camera" size={24} color="#2196F3" />
              </TouchableOpacity>
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setEditModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Hủy</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.saveButton} onPress={saveEditTrip}>
                <Text style={styles.saveButtonText}>Cập nhật</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Date Pickers for Edit Modal - temporarily disabled */}
      {/* {showEditStartDatePicker && (
        <DateTimePicker
          value={editTrip.startDate}
          mode="date"
          display="default"
          onChange={onEditStartDateChange}
        />
      )}

      {showEditEndDatePicker && (
        <DateTimePicker
          value={editTrip.endDate}
          mode="date"
          display="default"
          onChange={onEditEndDateChange}
        />
      )} */}

      {/* Feature Screens */}
      {selectedTrip && showWeatherScreen && (
        <Modal
          animationType="slide"
          transparent={false}
          visible={showWeatherScreen}
          onRequestClose={() => setShowWeatherScreen(false)}
        >
          <WeatherScreen trip={selectedTrip} onClose={() => setShowWeatherScreen(false)} />
        </Modal>
      )}

      {selectedTrip && showExpenseScreen && (
        <Modal
          animationType="slide"
          transparent={false}
          visible={showExpenseScreen}
          onRequestClose={() => setShowExpenseScreen(false)}
        >
          <ExpenseScreen trip={selectedTrip} onClose={() => setShowExpenseScreen(false)} />
        </Modal>
      )}

      {selectedTrip && showMediaScreen && (
        <Modal
          animationType="slide"
          transparent={false}
          visible={showMediaScreen}
          onRequestClose={() => setShowMediaScreen(false)}
        >
          <MediaManagerScreen trip={selectedTrip} onClose={() => setShowMediaScreen(false)} />
        </Modal>
      )}

      {/* Notes Table Modal */}
      {selectedTrip && (
        <NotesTable
          tripId={selectedTrip.id}
          visible={showNotesTable}
          onClose={() => setShowNotesTable(false)}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f5f5f5',
    flex: 1,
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
  addButton: {
    alignItems: 'center',
    backgroundColor: '#2196F3',
    borderRadius: 25,
    height: 50,
    justifyContent: 'center',
    width: 50,
  },
  listContainer: {
    padding: 20,
  },
  tripCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    elevation: 3,
    marginBottom: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  tripHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  tripTitle: {
    color: '#333',
    flex: 1,
    fontSize: 18,
    fontWeight: 'bold',
  },
  tripInfo: {
    gap: 8,
  },
  infoRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  infoText: {
    color: '#666',
    fontSize: 14,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    borderRadius: 12,
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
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
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    borderColor: '#ddd',
    borderRadius: 8,
    borderWidth: 1,
    fontSize: 16,
    marginBottom: 16,
    padding: 12,
  },
  dateInput: {
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
    borderColor: '#ddd',
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
    padding: 12,
  },
  dateText: {
    color: '#333',
    fontSize: 16,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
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
  tripTitleContainer: {
    flex: 1,
  },
  createdBy: {
    color: '#999',
    fontSize: 12,
    marginTop: 2,
  },
  tripActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    borderRadius: 4,
    padding: 6,
  },
  tripImages: {
    marginBottom: 12,
  },
  tripImage: {
    borderRadius: 8,
    height: 60,
    marginRight: 8,
    width: 60,
  },
  imageContainer: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  imageItem: {
    marginRight: 12,
    position: 'relative',
  },
  selectedImage: {
    borderRadius: 8,
    height: 80,
    width: 80,
  },
  removeImageButton: {
    alignItems: 'center',
    backgroundColor: '#FF5722',
    borderRadius: 12,
    height: 24,
    justifyContent: 'center',
    position: 'absolute',
    right: -8,
    top: -8,
    width: 24,
  },
  addImageButton: {
    alignItems: 'center',
    backgroundColor: '#f0f8ff',
    borderColor: '#2196F3',
    borderRadius: 8,
    borderStyle: 'dashed',
    borderWidth: 2,
    height: 80,
    justifyContent: 'center',
    width: 80,
  },
  // Trip Detail Modal Styles
  tripDetailModal: {
    backgroundColor: 'white',
    borderRadius: 20,
    elevation: 8,
    margin: 20,
    marginTop: 50,
    maxHeight: '90%',
    padding: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  tripDetailHeader: {
    alignItems: 'center',
    borderBottomColor: '#f0f0f0',
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  closeButton: {
    backgroundColor: '#f5f5f5',
    borderRadius: 20,
    padding: 8,
  },
  tripDetailTitle: {
    color: '#333',
    flex: 1,
    fontSize: 18,
    fontWeight: 'bold',
    marginRight: 40,
    textAlign: 'center',
  },
  tripDetailContent: {
    flex: 1,
    padding: 20,
  },
  tripDetailName: {
    color: '#333',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  tripDetailSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    color: '#333',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  detailRow: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: 16,
  },
  detailTextContainer: {
    flex: 1,
    marginLeft: 12,
  },
  detailLabel: {
    color: '#666',
    fontSize: 12,
    letterSpacing: 0.5,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  detailValue: {
    color: '#333',
    fontSize: 16,
    fontWeight: '500',
  },
  statusBadgeDetail: {
    alignSelf: 'flex-start',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  statusTextDetail: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  tripDetailImage: {
    borderRadius: 12,
    height: 120,
    marginRight: 12,
    width: 120,
  },
  tripDetailActions: {
    borderTopColor: '#f0f0f0',
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    paddingTop: 20,
  },
  editTripButton: {
    alignItems: 'center',
    backgroundColor: '#2196F3',
    borderRadius: 12,
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    marginRight: 8,
    paddingVertical: 14,
  },
  editTripButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  deleteTripButton: {
    alignItems: 'center',
    backgroundColor: '#FF5722',
    borderRadius: 12,
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    marginLeft: 8,
    paddingVertical: 14,
  },
  deleteTripButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  completeTripButton: {
    alignItems: 'center',
    backgroundColor: '#4CAF50',
    borderRadius: 12,
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    marginRight: 8,
    paddingVertical: 14,
  },
  completeTripButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  dateButton: {
    alignItems: 'center',
    backgroundColor: 'white',
    borderColor: '#ddd',
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: 16,
    padding: 12,
  },
  dateButtonText: {
    color: '#333',
    fontSize: 16,
    marginLeft: 8,
  },
  sectionLabel: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    marginTop: 8,
  },
  completedTripCard: {
    opacity: 0.8,
  },
  completedOverlay: {
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 12,
    bottom: 0,
    justifyContent: 'center',
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  completedText: {
    color: '#4CAF50',
    fontSize: 16,
    fontWeight: '600',
    marginTop: 8,
  },
  // Search and Filter Styles
  searchFilterContainer: {
    alignItems: 'center',
    backgroundColor: 'white',
    borderBottomColor: '#f0f0f0',
    borderBottomWidth: 1,
    flexDirection: 'row',
    padding: 16,
  },
  searchContainer: {
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 25,
    flex: 1,
    flexDirection: 'row',
    marginRight: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    color: '#333',
    flex: 1,
    fontSize: 16,
  },
  filterButton: {
    alignItems: 'center',
    backgroundColor: 'white',
    borderColor: '#2196F3',
    borderRadius: 20,
    borderWidth: 1,
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  filterButtonText: {
    color: '#2196F3',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 4,
  },
  filterDot: {
    backgroundColor: '#FF5722',
    borderRadius: 4,
    height: 8,
    marginLeft: 4,
    width: 8,
  },
  filterStatusBar: {
    backgroundColor: 'white',
    borderBottomColor: '#f0f0f0',
    borderBottomWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  filterChip: {
    backgroundColor: '#f8f9fa',
    borderColor: '#e0e0e0',
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  activeFilterChip: {
    backgroundColor: '#2196F3',
    borderColor: '#2196F3',
  },
  filterChipText: {
    color: '#666',
    fontSize: 14,
    fontWeight: '500',
  },
  activeFilterChipText: {
    color: 'white',
  },
  // Quick Actions Styles
  tripContainer: {
    marginBottom: 16,
  },
  quickActionsContainer: {
    backgroundColor: '#f8f9fa',
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    borderTopColor: '#e0e0e0',
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginHorizontal: 16,
    paddingVertical: 12,
  },
  quickActionButton: {
    alignItems: 'center',
    backgroundColor: '#4CAF50',
    borderRadius: 20,
    flexDirection: 'row',
    justifyContent: 'center',
    minWidth: 80,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  quickActionText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  // Tabs Styles
  tabsContainer: {
    backgroundColor: '#f8f9fa',
    flexDirection: 'row',
    marginBottom: 16,
    marginHorizontal: -20,
  },
  tab: {
    alignItems: 'center',
    borderBottomColor: 'transparent',
    borderBottomWidth: 2,
    flex: 1,
    flexDirection: 'column',
    paddingVertical: 12,
  },
  activeTab: {
    borderBottomColor: '#2196F3',
  },
  tabText: {
    color: '#666',
    fontSize: 12,
    fontWeight: '500',
    marginTop: 4,
  },
  activeTabText: {
    color: '#2196F3',
    fontWeight: '600',
  },
  // Budget Styles
  budgetCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 16,
  },
  budgetTotal: {
    color: '#333',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  budgetBreakdown: {
    gap: 8,
  },
  budgetItem: {
    color: '#666',
    fontSize: 16,
    paddingVertical: 4,
  },
  // Photo Grid Styles
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  gridPhoto: {
    borderRadius: 8,
    height: 100,
    width: 100,
  },
  emptyText: {
    color: '#666',
    fontSize: 16,
    paddingVertical: 32,
    textAlign: 'center',
  },
  // Notes Styles
  notesContainer: {
    gap: 12,
  },
  noteItem: {
    backgroundColor: '#f8f9fa',
    borderLeftColor: '#2196F3',
    borderLeftWidth: 4,
    borderRadius: 8,
    color: '#666',
    fontSize: 16,
    padding: 12,
  },
  // Feature Action Button Styles
  actionButtonsContainer: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },
  featureActionButton: {
    alignItems: 'center',
    backgroundColor: '#2196F3',
    borderRadius: 8,
    flexDirection: 'row',
    flex: 1,
    gap: 6,
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  featureActionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default TripsScreen;
