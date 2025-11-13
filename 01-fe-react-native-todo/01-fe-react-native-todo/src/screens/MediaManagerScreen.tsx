import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Image,
  Alert,
  TextInput,
  Modal,
  Dimensions,
  RefreshControl
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import MediaService, { MediaItem, MediaCategory, MediaGallery } from '../services/MediaService';
import PhotoGallery from '../components/PhotoGallery';
import ToastService from '../services/ToastService';
import { Trip } from '../types';

interface MediaManagerScreenProps {
  trip: Trip;
  onClose: () => void;
}

const { width: screenWidth } = Dimensions.get('window');

export default function MediaManagerScreen({ trip, onClose }: MediaManagerScreenProps) {
  const { theme } = useTheme();
  const [mediaGallery, setMediaGallery] = useState<MediaGallery | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<MediaCategory | 'all'>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showGallery, setShowGallery] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [selectionMode, setSelectionMode] = useState(false);

  const styles = themedStyles(theme);

  useEffect(() => {
    loadMediaGallery();
  }, [trip.id, selectedCategory]);

  const loadMediaGallery = () => {
    const gallery = MediaService.getMediaGallery(trip.id);
    setMediaGallery(gallery);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate refresh
    loadMediaGallery();
    setRefreshing(false);
  };

  const getFilteredMedia = (): MediaItem[] => {
    if (!mediaGallery) return [];

    let items = selectedCategory === 'all' ? mediaGallery.items : mediaGallery.categories[selectedCategory];
    
    if (searchQuery.trim()) {
      items = MediaService.searchMedia(searchQuery, trip.id);
    }

    return items;
  };

  const handleTakePhoto = async () => {
    try {
      setLoading(true);
      const mediaItem = await MediaService.takePhoto(trip.id);
      if (mediaItem) {
        loadMediaGallery();
        ToastService.success('Đã chụp ảnh thành công!');
      }
    } catch (error) {
      ToastService.error('Không thể chụp ảnh');
    } finally {
      setLoading(false);
      setShowUploadModal(false);
    }
  };

  const handleRecordVideo = async () => {
    try {
      setLoading(true);
      const mediaItem = await MediaService.recordVideo(trip.id);
      if (mediaItem) {
        loadMediaGallery();
        ToastService.success('Đã quay video thành công!');
      }
    } catch (error) {
      ToastService.error('Không thể quay video');
    } finally {
      setLoading(false);
      setShowUploadModal(false);
    }
  };

  const handleSelectFromGallery = async () => {
    try {
      setLoading(true);
      const mediaItems = await MediaService.selectFromGallery(trip.id, true);
      if (mediaItems.length > 0) {
        loadMediaGallery();
        ToastService.success(`Đã thêm ${mediaItems.length} file thành công!`);
      }
    } catch (error) {
      ToastService.error('Không thể chọn file từ thư viện');
    } finally {
      setLoading(false);
      setShowUploadModal(false);
    }
  };

  const handleDeleteSelected = () => {
    Alert.alert(
      'Xác nhận xóa',
      `Bạn có chắc chắn muốn xóa ${selectedItems.length} file đã chọn?`,
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: () => {
            selectedItems.forEach(id => MediaService.deleteMedia(id));
            setSelectedItems([]);
            setSelectionMode(false);
            loadMediaGallery();
            ToastService.success('Đã xóa file thành công');
          }
        }
      ]
    );
  };

  const handleExportToAlbum = async () => {
    if (selectedItems.length === 0) return;

    try {
      const items = getFilteredMedia().filter(item => selectedItems.includes(item.id));
      const success = await MediaService.exportMediaToAlbum(items, `${trip.destination} - ${new Date().toLocaleDateString()}`);
      
      if (success) {
        ToastService.success('Đã xuất album thành công!');
        setSelectedItems([]);
        setSelectionMode(false);
      } else {
        ToastService.error('Không thể xuất album');
      }
    } catch (error) {
      ToastService.error('Lỗi khi xuất album');
    }
  };

  const toggleItemSelection = (itemId: string) => {
    if (selectedItems.includes(itemId)) {
      setSelectedItems(prev => prev.filter(id => id !== itemId));
    } else {
      setSelectedItems(prev => [...prev, itemId]);
    }
  };

  const renderGridItem = ({ item, index }: { item: MediaItem; index: number }) => (
    <TouchableOpacity
      style={[
        styles.gridItem,
        selectionMode && selectedItems.includes(item.id) && styles.gridItemSelected
      ]}
      onPress={() => {
        if (selectionMode) {
          toggleItemSelection(item.id);
        } else {
          setGalleryIndex(index);
          setShowGallery(true);
        }
      }}
      onLongPress={() => {
        if (!selectionMode) {
          setSelectionMode(true);
          setSelectedItems([item.id]);
        }
      }}
    >
      <Image
        source={{ uri: item.thumbnail || item.uri }}
        style={styles.gridItemImage}
      />
      
      {item.type === 'video' && (
        <View style={styles.videoIndicator}>
          <Ionicons name="play" size={16} color={theme.surface} />
        </View>
      )}

      {selectionMode && (
        <View style={styles.selectionOverlay}>
          <View style={[
            styles.selectionCheckbox,
            selectedItems.includes(item.id) && styles.selectionCheckboxSelected
          ]}>
            {selectedItems.includes(item.id) && (
              <Ionicons name="checkmark" size={16} color={theme.surface} />
            )}
          </View>
        </View>
      )}

      <View style={styles.gridItemInfo}>
        <Text style={styles.gridItemSize}>
          {MediaService.formatFileSize(item.size)}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const renderListItem = ({ item, index }: { item: MediaItem; index: number }) => (
    <TouchableOpacity
      style={[
        styles.listItem,
        selectionMode && selectedItems.includes(item.id) && styles.listItemSelected
      ]}
      onPress={() => {
        if (selectionMode) {
          toggleItemSelection(item.id);
        } else {
          setGalleryIndex(index);
          setShowGallery(true);
        }
      }}
      onLongPress={() => {
        if (!selectionMode) {
          setSelectionMode(true);
          setSelectedItems([item.id]);
        }
      }}
    >
      <Image
        source={{ uri: item.thumbnail || item.uri }}
        style={styles.listItemImage}
      />
      
      <View style={styles.listItemInfo}>
        <Text style={styles.listItemTitle} numberOfLines={1}>
          {item.description || 'Không có tiêu đề'}
        </Text>
        <Text style={styles.listItemSubtitle}>
          {item.timestamp.toLocaleDateString('vi-VN')} • {MediaService.formatFileSize(item.size)}
        </Text>
        {item.tags.length > 0 && (
          <Text style={styles.listItemTags} numberOfLines={1}>
            {item.tags.join(', ')}
          </Text>
        )}
      </View>

      {item.type === 'video' && (
        <View style={styles.videoIndicatorList}>
          <Ionicons name="play" size={20} color={theme.primary} />
        </View>
      )}

      {selectionMode && (
        <View style={[
          styles.selectionCheckbox,
          selectedItems.includes(item.id) && styles.selectionCheckboxSelected
        ]}>
          {selectedItems.includes(item.id) && (
            <Ionicons name="checkmark" size={16} color={theme.surface} />
          )}
        </View>
      )}
    </TouchableOpacity>
  );

  const categories: { key: MediaCategory | 'all'; name: string; icon: string }[] = [
    { key: 'all', name: 'Tất cả', icon: 'grid-outline' },
    { key: 'landscape', name: 'Phong cảnh', icon: 'mountain-outline' },
    { key: 'food', name: 'Ẩm thực', icon: 'restaurant-outline' },
    { key: 'people', name: 'Con người', icon: 'people-outline' },
    { key: 'architecture', name: 'Kiến trúc', icon: 'business-outline' },
    { key: 'activities', name: 'Hoạt động', icon: 'camera-outline' },
  ];

  const filteredMedia = getFilteredMedia();

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={theme.text} />
        </TouchableOpacity>
        
        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>Media</Text>
          <Text style={styles.headerSubtitle}>
            {filteredMedia.length} file • {mediaGallery && MediaService.formatFileSize(mediaGallery.totalSize)}
          </Text>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity
            onPress={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
            style={styles.headerActionButton}
          >
            <Ionicons
              name={viewMode === 'grid' ? 'list' : 'grid'}
              size={24}
              color={theme.text}
            />
          </TouchableOpacity>
          
          <TouchableOpacity
            onPress={() => setShowUploadModal(true)}
            style={styles.addButton}
          >
            <Ionicons name="add" size={24} color={theme.surface} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Selection Mode Header */}
      {selectionMode && (
        <View style={styles.selectionHeader}>
          <TouchableOpacity
            onPress={() => {
              setSelectionMode(false);
              setSelectedItems([]);
            }}
            style={styles.selectionCancelButton}
          >
            <Text style={styles.selectionCancelText}>Hủy</Text>
          </TouchableOpacity>

          <Text style={styles.selectionCount}>
            Đã chọn {selectedItems.length} file
          </Text>

          <View style={styles.selectionActions}>
            <TouchableOpacity onPress={handleExportToAlbum} style={styles.selectionAction}>
              <Ionicons name="download-outline" size={20} color={theme.primary} />
            </TouchableOpacity>
            <TouchableOpacity onPress={handleDeleteSelected} style={styles.selectionAction}>
              <Ionicons name="trash-outline" size={20} color={theme.error} />
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={theme.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Tìm kiếm ảnh, video..."
          placeholderTextColor={theme.textSecondary}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color={theme.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      {/* Category Filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoryFilter}
        contentContainerStyle={styles.categoryFilterContent}
      >
        {categories.map((category) => (
          <TouchableOpacity
            key={category.key}
            style={[
              styles.categoryButton,
              selectedCategory === category.key && styles.categoryButtonActive
            ]}
            onPress={() => setSelectedCategory(category.key)}
          >
            <Ionicons
              name={category.icon as any}
              size={16}
              color={selectedCategory === category.key ? theme.surface : theme.text}
            />
            <Text style={[
              styles.categoryText,
              selectedCategory === category.key && styles.categoryTextActive
            ]}>
              {category.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Media Grid/List */}
      <FlatList
        data={filteredMedia}
        renderItem={viewMode === 'grid' ? renderGridItem : renderListItem}
        keyExtractor={(item) => item.id}
        numColumns={viewMode === 'grid' ? 3 : 1}
        key={viewMode} // Force re-render when view mode changes
        contentContainerStyle={styles.mediaList}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[theme.primary]}
            tintColor={theme.primary}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="images-outline" size={64} color={theme.textSecondary} />
            <Text style={styles.emptyText}>Chưa có ảnh hoặc video nào</Text>
            <TouchableOpacity
              style={styles.emptyButton}
              onPress={() => setShowUploadModal(true)}
            >
              <Text style={styles.emptyButtonText}>Thêm media đầu tiên</Text>
            </TouchableOpacity>
          </View>
        }
      />

      {/* Upload Modal */}
      <Modal
        visible={showUploadModal}
        animationType="slide"
        presentationStyle="pageSheet"
        transparent
      >
        <View style={styles.uploadModalOverlay}>
          <View style={styles.uploadModal}>
            <Text style={styles.uploadModalTitle}>Thêm media</Text>
            
            <TouchableOpacity
              style={styles.uploadOption}
              onPress={handleTakePhoto}
              disabled={loading}
            >
              <Ionicons name="camera-outline" size={24} color={theme.primary} />
              <Text style={styles.uploadOptionText}>Chụp ảnh</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.uploadOption}
              onPress={handleRecordVideo}
              disabled={loading}
            >
              <Ionicons name="videocam-outline" size={24} color={theme.primary} />
              <Text style={styles.uploadOptionText}>Quay video</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.uploadOption}
              onPress={handleSelectFromGallery}
              disabled={loading}
            >
              <Ionicons name="images-outline" size={24} color={theme.primary} />
              <Text style={styles.uploadOptionText}>Chọn từ thư viện</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.uploadCancelButton}
              onPress={() => setShowUploadModal(false)}
            >
              <Text style={styles.uploadCancelText}>Hủy</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Photo Gallery */}
      <PhotoGallery
        tripId={trip.id}
        visible={showGallery}
        initialIndex={galleryIndex}
        onClose={() => setShowGallery(false)}
        onAddMedia={() => setShowUploadModal(true)}
      />
    </View>
  );
}

const themedStyles = (theme: any) => StyleSheet.create({
  addButton: {
    alignItems: 'center',
    backgroundColor: theme.primary,
    borderRadius: 20,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  backButton: {
    marginRight: 16,
  },
  categoryButton: {
    alignItems: 'center',
    backgroundColor: theme.surface,
    borderColor: theme.border,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    marginRight: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  categoryButtonActive: {
    backgroundColor: theme.primary,
    borderColor: theme.primary,
  },
  categoryFilter: {
    marginBottom: 8,
  },
  categoryFilterContent: {
    paddingHorizontal: 16,
  },
  categoryText: {
    color: theme.text,
    fontSize: 12,
    marginLeft: 4,
  },
  categoryTextActive: {
    color: theme.surface,
  },
  container: {
    backgroundColor: theme.background,
    flex: 1,
  },
  emptyButton: {
    backgroundColor: theme.primary,
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  emptyButtonText: {
    color: theme.surface,
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    color: theme.textSecondary,
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    marginTop: 16,
  },
  gridItem: {
    backgroundColor: theme.surface,
    borderRadius: 8,
    height: (screenWidth - 48) / 3,
    margin: 2,
    overflow: 'hidden',
    width: (screenWidth - 48) / 3,
  },
  gridItemImage: {
    flex: 1,
    width: '100%',
  },
  gridItemInfo: {
    backgroundColor: 'rgba(0,0,0,0.6)',
    bottom: 0,
    left: 0,
    padding: 4,
    position: 'absolute',
    right: 0,
  },
  gridItemSelected: {
    borderColor: theme.primary,
    borderWidth: 3,
  },
  gridItemSize: {
    color: theme.surface,
    fontSize: 10,
    textAlign: 'center',
  },
  header: {
    alignItems: 'center',
    backgroundColor: theme.surface,
    borderBottomColor: theme.border,
    borderBottomWidth: 1,
    flexDirection: 'row',
    padding: 16,
    paddingTop: 50,
  },
  headerActionButton: {
    marginRight: 12,
    padding: 8,
  },
  headerActions: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  headerInfo: {
    flex: 1,
  },
  headerSubtitle: {
    color: theme.textSecondary,
    fontSize: 14,
  },
  headerTitle: {
    color: theme.text,
    fontSize: 20,
    fontWeight: '600',
  },
  listItem: {
    alignItems: 'center',
    backgroundColor: theme.surface,
    borderRadius: 12,
    flexDirection: 'row',
    marginBottom: 8,
    padding: 12,
  },
  listItemImage: {
    borderRadius: 8,
    height: 60,
    marginRight: 12,
    width: 60,
  },
  listItemInfo: {
    flex: 1,
  },
  listItemSelected: {
    borderColor: theme.primary,
    borderWidth: 2,
  },
  listItemSubtitle: {
    color: theme.textSecondary,
    fontSize: 14,
    marginBottom: 2,
  },
  listItemTags: {
    color: theme.primary,
    fontSize: 12,
  },
  listItemTitle: {
    color: theme.text,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  mediaList: {
    padding: 16,
  },
  searchContainer: {
    alignItems: 'center',
    backgroundColor: theme.surface,
    borderColor: theme.border,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    margin: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  searchInput: {
    color: theme.text,
    flex: 1,
    fontSize: 16,
    marginLeft: 8,
  },
  selectionAction: {
    marginLeft: 16,
    padding: 8,
  },
  selectionActions: {
    flexDirection: 'row',
  },
  selectionCancelButton: {
    padding: 8,
  },
  selectionCancelText: {
    color: theme.primary,
    fontWeight: '600',
  },
  selectionCheckbox: {
    alignItems: 'center',
    backgroundColor: 'transparent',
    borderColor: theme.surface,
    borderRadius: 12,
    borderWidth: 2,
    height: 24,
    justifyContent: 'center',
    width: 24,
  },
  selectionCheckboxSelected: {
    backgroundColor: theme.primary,
    borderColor: theme.primary,
  },
  selectionCount: {
    color: theme.text,
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  selectionHeader: {
    alignItems: 'center',
    backgroundColor: theme.primaryLight,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
  },
  selectionOverlay: {
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
    bottom: 0,
    justifyContent: 'center',
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  uploadCancelButton: {
    alignItems: 'center',
    marginTop: 8,
    paddingVertical: 16,
  },
  uploadCancelText: {
    color: theme.error,
    fontSize: 16,
    fontWeight: '600',
  },
  uploadModal: {
    backgroundColor: theme.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
  },
  uploadModalOverlay: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    flex: 1,
    justifyContent: 'flex-end',
  },
  uploadModalTitle: {
    color: theme.text,
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 20,
    textAlign: 'center',
  },
  uploadOption: {
    alignItems: 'center',
    backgroundColor: theme.background,
    borderRadius: 12,
    flexDirection: 'row',
    marginBottom: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  uploadOptionText: {
    color: theme.text,
    fontSize: 16,
    marginLeft: 16,
  },
  videoIndicator: {
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 12,
    padding: 4,
    position: 'absolute',
    right: 8,
    top: 8,
  },
  videoIndicatorList: {
    marginRight: 12,
  },
});