import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Modal,
  FlatList,
  Image,
  Animated,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import MediaService, { MediaItem, MediaCategory } from '../services/MediaService';

interface PhotoGalleryProps {
  tripId: string;
  visible: boolean;
  initialIndex?: number;
  onClose: () => void;
  onAddMedia?: () => void;
}

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export default function PhotoGallery({ 
  tripId, 
  visible, 
  initialIndex = 0, 
  onClose, 
  onAddMedia 
}: PhotoGalleryProps) {
  const { theme } = useTheme();
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [selectedCategory, setSelectedCategory] = useState<MediaCategory | 'all'>('all');
  const [showInfo, setShowInfo] = useState(false);
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);

  // Zoom and pan states
  const [scale, setScale] = useState(1);
  const [translateX, setTranslateX] = useState(0);
  const [translateY, setTranslateY] = useState(0);

  // Animation refs
  const scaleValue = useRef(new Animated.Value(1)).current;
  const translateXValue = useRef(new Animated.Value(0)).current;
  const translateYValue = useRef(new Animated.Value(0)).current;

  const styles = themedStyles(theme);

  React.useEffect(() => {
    if (visible) {
      loadMediaItems();
    }
  }, [visible, selectedCategory, tripId]);

  const loadMediaItems = () => {
    const gallery = MediaService.getMediaGallery(tripId);
    let items = gallery.items;
    
    if (selectedCategory !== 'all') {
      items = gallery.categories[selectedCategory];
    }
    
    setMediaItems(items);
  };

  const resetZoom = () => {
    Animated.parallel([
      Animated.timing(scaleValue, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(translateXValue, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(translateYValue, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
    
    setScale(1);
    setTranslateX(0);
    setTranslateY(0);
  };

  const handlePinchGesture = (event: any) => {
    const { scale: newScale } = event.nativeEvent;
    const clampedScale = Math.max(1, Math.min(newScale, 5));
    
    scaleValue.setValue(clampedScale);
    setScale(clampedScale);
  };

  const handlePinchEnd = () => {
    if (scale < 1.1) {
      resetZoom();
    }
  };

  const handlePanGesture = (event: any) => {
    if (scale > 1) {
      const { translationX, translationY } = event.nativeEvent;
      
      translateXValue.setValue(translationX);
      translateYValue.setValue(translationY);
      setTranslateX(translationX);
      setTranslateY(translationY);
    }
  };

  const navigateToNext = () => {
    if (currentIndex < mediaItems.length - 1) {
      setCurrentIndex(currentIndex + 1);
      resetZoom();
    }
  };

  const navigateToPrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      resetZoom();
    }
  };

  const deleteCurrentMedia = () => {
    const currentItem = mediaItems[currentIndex];
    if (currentItem) {
      MediaService.deleteMedia(currentItem.id);
      loadMediaItems();
      
      if (currentIndex >= mediaItems.length - 1 && currentIndex > 0) {
        setCurrentIndex(currentIndex - 1);
      }
    }
  };

  const renderPhotoViewer = () => {
    if (!mediaItems[currentIndex]) return null;

    const currentItem = mediaItems[currentIndex];
    
    return (
      <View style={styles.photoViewerContainer}>
        <TouchableOpacity 
          activeOpacity={1}
          onPress={resetZoom}
          style={styles.photoContainer}
        >
          <Animated.View style={[
            styles.photoWrapper,
            {
              transform: [
                { scale: scaleValue },
                { translateX: translateXValue },
                { translateY: translateYValue },
              ],
            },
          ]}>
            {currentItem.type === 'photo' ? (
              <Image
                source={{ uri: currentItem.uri }}
                style={styles.photo}
                resizeMode="contain"
              />
            ) : (
              <View style={styles.videoPlaceholder}>
                <Ionicons name="play-circle" size={80} color={theme.primary} />
                <Text style={styles.videoText}>Video</Text>
                {currentItem.duration && (
                  <Text style={styles.videoDuration}>
                    {Math.floor(currentItem.duration / 60)}:{(currentItem.duration % 60).toFixed(0).padStart(2, '0')}
                  </Text>
                )}
              </View>
            )}
          </Animated.View>
        </TouchableOpacity>

        {/* Navigation buttons */}
        {currentIndex > 0 && (
          <TouchableOpacity
            style={[styles.navButton, styles.prevButton]}
            onPress={navigateToPrevious}
          >
            <Ionicons name="chevron-back" size={30} color={theme.surface} />
          </TouchableOpacity>
        )}

        {currentIndex < mediaItems.length - 1 && (
          <TouchableOpacity
            style={[styles.navButton, styles.nextButton]}
            onPress={navigateToNext}
          >
            <Ionicons name="chevron-forward" size={30} color={theme.surface} />
          </TouchableOpacity>
        )}
      </View>
    );
  };

  const renderThumbnailGrid = () => (
    <FlatList
      data={mediaItems}
      numColumns={3}
      renderItem={({ item, index }) => (
        <TouchableOpacity
          style={[
            styles.thumbnail,
            currentIndex === index && styles.thumbnailActive
          ]}
          onPress={() => {
            setCurrentIndex(index);
            resetZoom();
          }}
        >
          <Image
            source={{ uri: item.thumbnail || item.uri }}
            style={styles.thumbnailImage}
          />
          {item.type === 'video' && (
            <View style={styles.videoIcon}>
              <Ionicons name="play" size={16} color={theme.surface} />
            </View>
          )}
        </TouchableOpacity>
      )}
      keyExtractor={(item) => item.id}
      style={styles.thumbnailGrid}
      contentContainerStyle={styles.thumbnailGridContent}
    />
  );

  const categories: { key: MediaCategory | 'all'; name: string; icon: string }[] = [
    { key: 'all', name: 'Tất cả', icon: 'grid-outline' },
    { key: 'landscape', name: 'Phong cảnh', icon: 'mountain-outline' },
    { key: 'food', name: 'Ẩm thực', icon: 'restaurant-outline' },
    { key: 'people', name: 'Con người', icon: 'people-outline' },
    { key: 'architecture', name: 'Kiến trúc', icon: 'business-outline' },
    { key: 'activities', name: 'Hoạt động', icon: 'camera-outline' },
  ];

  if (!visible) return null;

  return (
    <Modal visible={visible} animationType="fade">
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.headerButton}>
            <Ionicons name="close" size={24} color={theme.surface} />
          </TouchableOpacity>
          
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>
              {currentIndex + 1} / {mediaItems.length}
            </Text>
          </View>

          <View style={styles.headerActions}>
            <TouchableOpacity 
              onPress={() => setShowInfo(!showInfo)} 
              style={styles.headerButton}
            >
              <Ionicons name="information-circle-outline" size={24} color={theme.surface} />
            </TouchableOpacity>
            <TouchableOpacity onPress={deleteCurrentMedia} style={styles.headerButton}>
              <Ionicons name="trash-outline" size={24} color={theme.surface} />
            </TouchableOpacity>
            {onAddMedia && (
              <TouchableOpacity onPress={onAddMedia} style={styles.headerButton}>
                <Ionicons name="add" size={24} color={theme.surface} />
              </TouchableOpacity>
            )}
          </View>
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
                color={selectedCategory === category.key ? theme.surface : theme.surface}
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

        {/* Main Content */}
        <View style={styles.mainContent}>
          {renderPhotoViewer()}
          
          {/* Thumbnail strip at bottom */}
          <View style={styles.thumbnailStrip}>
            {renderThumbnailGrid()}
          </View>
        </View>

        {/* Info Panel */}
        {showInfo && mediaItems[currentIndex] && (
          <View style={styles.infoPanel}>
            <ScrollView style={styles.infoPanelContent}>
              <Text style={styles.infoTitle}>Thông tin ảnh</Text>
              
              <View style={styles.infoSection}>
                <Text style={styles.infoLabel}>Mô tả:</Text>
                <Text style={styles.infoValue}>
                  {mediaItems[currentIndex].description || 'Chưa có mô tả'}
                </Text>
              </View>

              <View style={styles.infoSection}>
                <Text style={styles.infoLabel}>Danh mục:</Text>
                <Text style={styles.infoValue}>
                  {getCategoryName(mediaItems[currentIndex].category || 'other')}
                </Text>
              </View>

              <View style={styles.infoSection}>
                <Text style={styles.infoLabel}>Thời gian:</Text>
                <Text style={styles.infoValue}>
                  {mediaItems[currentIndex].timestamp.toLocaleString('vi-VN')}
                </Text>
              </View>

              <View style={styles.infoSection}>
                <Text style={styles.infoLabel}>Kích thước:</Text>
                <Text style={styles.infoValue}>
                  {MediaService.formatFileSize(mediaItems[currentIndex].size)}
                </Text>
              </View>

              {mediaItems[currentIndex].location && (
                <View style={styles.infoSection}>
                  <Text style={styles.infoLabel}>Vị trí:</Text>
                  <Text style={styles.infoValue}>
                    {mediaItems[currentIndex].location!.latitude.toFixed(6)}, {mediaItems[currentIndex].location!.longitude.toFixed(6)}
                  </Text>
                </View>
              )}

              {mediaItems[currentIndex].tags.length > 0 && (
                <View style={styles.infoSection}>
                  <Text style={styles.infoLabel}>Tags:</Text>
                  <View style={styles.tagContainer}>
                    {mediaItems[currentIndex].tags.map((tag, index) => (
                      <View key={index} style={styles.tag}>
                        <Text style={styles.tagText}>{tag}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}
            </ScrollView>
          </View>
        )}
      </View>
    </Modal>
  );
}

// Helper function for category names
const getCategoryName = (category: string): string => {
  const categoryNames: { [key: string]: string } = {
    landscape: 'Phong cảnh',
    food: 'Ẩm thực',
    people: 'Con người',
    architecture: 'Kiến trúc',
    transportation: 'Di chuyển',
    activities: 'Hoạt động',
    accommodation: 'Lưu trú',
    shopping: 'Mua sắm',
    other: 'Khác',
  };
  return categoryNames[category] || category;
};

const themedStyles = (theme: any) => StyleSheet.create({
  categoryButton: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 16,
    flexDirection: 'row',
    marginRight: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  categoryButtonActive: {
    backgroundColor: theme.primary,
  },
  categoryFilter: {
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  categoryFilterContent: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  categoryText: {
    color: theme.surface,
    fontSize: 12,
    marginLeft: 4,
  },
  categoryTextActive: {
    color: theme.surface,
  },
  container: {
    backgroundColor: '#000',
    flex: 1,
  },
  header: {
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 10,
    paddingHorizontal: 16,
    paddingTop: 50,
  },
  headerActions: {
    flexDirection: 'row',
  },
  headerButton: {
    padding: 8,
  },
  headerCenter: {
    alignItems: 'center',
    flex: 1,
  },
  headerTitle: {
    color: theme.surface,
    fontSize: 16,
    fontWeight: '600',
  },
  infoLabel: {
    color: theme.surface,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  infoPanel: {
    backgroundColor: 'rgba(0,0,0,0.9)',
    borderBottomLeftRadius: 12,
    borderTopLeftRadius: 12,
    bottom: 120,
    position: 'absolute',
    right: 0,
    top: 100,
    width: 300,
  },
  infoPanelContent: {
    flex: 1,
    padding: 16,
  },
  infoSection: {
    marginBottom: 12,
  },
  infoTitle: {
    color: theme.surface,
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  infoValue: {
    color: theme.surface,
    fontSize: 14,
    opacity: 0.8,
  },
  mainContent: {
    flex: 1,
  },
  navButton: {
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 25,
    height: 50,
    justifyContent: 'center',
    marginTop: -25,
    position: 'absolute',
    top: '50%',
    width: 50,
  },
  nextButton: {
    right: 16,
  },
  photo: {
    height: '100%',
    width: screenWidth,
  },
  photoContainer: {
    alignItems: 'center',
    height: screenHeight * 0.7,
    justifyContent: 'center',
    width: screenWidth,
  },
  photoViewerContainer: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  photoWrapper: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'center',
    width: '100%',
  },
  prevButton: {
    left: 16,
  },
  tag: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 4,
    marginBottom: 4,
    marginRight: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  tagContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tagText: {
    color: theme.surface,
    fontSize: 12,
  },
  thumbnail: {
    borderRadius: 8,
    height: 80,
    margin: 4,
    overflow: 'hidden',
    width: (screenWidth - 48) / 3,
  },
  thumbnailActive: {
    borderColor: theme.primary,
    borderWidth: 2,
  },
  thumbnailGrid: {
    flex: 1,
  },
  thumbnailGridContent: {
    padding: 8,
  },
  thumbnailImage: {
    height: '100%',
    width: '100%',
  },
  thumbnailStrip: {
    backgroundColor: 'rgba(0,0,0,0.8)',
    height: 120,
  },
  videoDuration: {
    color: theme.surface,
    fontSize: 14,
    marginTop: 4,
  },
  videoIcon: {
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 12,
    padding: 4,
    position: 'absolute',
    right: 8,
    top: 8,
  },
  videoPlaceholder: {
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
    height: '100%',
    justifyContent: 'center',
    width: screenWidth,
  },
  videoText: {
    color: theme.surface,
    fontSize: 18,
    fontWeight: '600',
    marginTop: 8,
  },
});