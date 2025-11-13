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
  Image,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { groupService } from '../services/groupService';
import { GroupPhoto, Group, PhotoComment } from '../types/Group';
import { ImageService } from '../services/imageService';

interface GroupPhotosScreenProps {
  route: {
    params: {
      groupId: string;
    };
  };
}

const { width } = Dimensions.get('window');
const photoSize = (width - 60) / 3; // 3 photos per row with margins

const GroupPhotosScreen: React.FC<GroupPhotosScreenProps> = ({ route }) => {
  const { groupId } = route.params;
  const { user } = useAuth();
  const [group, setGroup] = useState<Group | null>(null);
  const [photos, setPhotos] = useState<GroupPhoto[]>([]);
  const [selectedPhoto, setSelectedPhoto] = useState<GroupPhoto | null>(null);
  const [photoDetailVisible, setPhotoDetailVisible] = useState(false);
  const [uploadModalVisible, setUploadModalVisible] = useState(false);
  const [uploadForm, setUploadForm] = useState({
    description: '',
    tripId: ''
  });
  const [selectedImages, setSelectedImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadPhotosData();
  }, [groupId]);

  const loadPhotosData = async () => {
    try {
      setLoading(true);
      const [groupData, photosData] = await Promise.all([
        groupService.getGroupById(groupId),
        groupService.getGroupPhotos(groupId)
      ]);
      
      setGroup(groupData);
      setPhotos(photosData);
    } catch (error) {
      console.error('Error loading photos data:', error);
      Alert.alert('Lỗi', 'Không thể tải dữ liệu ảnh');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectImages = () => {
    ImageService.showImagePickerOptions(
      async () => {
        const image = await ImageService.takePhoto();
        if (image) {
          setSelectedImages([image.uri]);
        }
      },
      async () => {
        try {
          const images = await ImageService.pickMultipleImages();
          if (images && images.length > 0) {
            setSelectedImages(images.map(img => img.uri));
          }
        } catch (error) {
          // Fallback to single image selection
          const image = await ImageService.pickImage();
          if (image) {
            setSelectedImages([image.uri]);
          }
        }
      }
    );
  };

  const handleUploadPhotos = async () => {
    if (selectedImages.length === 0) {
      Alert.alert('Lỗi', 'Vui lòng chọn ít nhất một ảnh');
      return;
    }

    if (!user) {
      Alert.alert('Lỗi', 'Bạn cần đăng nhập');
      return;
    }

    try {
      setLoading(true);

      // Upload each selected image
      for (const imageUri of selectedImages) {
        await groupService.uploadGroupPhoto(groupId, {
          groupId,
          uploadedBy: user.id,
          username: user.username,
          imageUri,
          description: uploadForm.description,
          tripId: uploadForm.tripId || undefined,
        });
      }

      setSelectedImages([]);
      setUploadForm({ description: '', tripId: '' });
      setUploadModalVisible(false);
      loadPhotosData();
      
      Alert.alert('Thành công', `Đã upload ${selectedImages.length} ảnh!`);
    } catch (error: any) {
      Alert.alert('Lỗi', error.message || 'Không thể upload ảnh');
    } finally {
      setLoading(false);
    }
  };

  const handleLikePhoto = async (photoId: string) => {
    if (!user) return;

    try {
      // This would typically be an API call
      // For now, we'll simulate it by updating local state
      const updatedPhotos = photos.map(photo => {
        if (photo.id === photoId) {
          const isLiked = photo.likes.includes(user.id);
          return {
            ...photo,
            likes: isLiked 
              ? photo.likes.filter(id => id !== user.id)
              : [...photo.likes, user.id]
          };
        }
        return photo;
      });
      
      setPhotos(updatedPhotos);
      
      // Update selected photo if it's the one being liked
      if (selectedPhoto?.id === photoId) {
        const updatedPhoto = updatedPhotos.find(p => p.id === photoId);
        if (updatedPhoto) {
          setSelectedPhoto(updatedPhoto);
        }
      }
    } catch (error) {
      console.error('Error liking photo:', error);
    }
  };

  const handleAddComment = async (photoId: string, comment: string) => {
    if (!user || !comment.trim()) return;

    try {
      // This would typically be an API call
      // For now, we'll simulate it by updating local state
      const newComment: PhotoComment = {
        id: Date.now().toString(),
        photoId,
        userId: user.id,
        username: user.username,
        comment: comment.trim(),
        commentedAt: new Date().toISOString()
      };

      const updatedPhotos = photos.map(photo => {
        if (photo.id === photoId) {
          return {
            ...photo,
            comments: [...photo.comments, newComment]
          };
        }
        return photo;
      });
      
      setPhotos(updatedPhotos);
      
      // Update selected photo if it's the one being commented on
      if (selectedPhoto?.id === photoId) {
        const updatedPhoto = updatedPhotos.find(p => p.id === photoId);
        if (updatedPhoto) {
          setSelectedPhoto(updatedPhoto);
        }
      }
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  const openPhotoDetail = (photo: GroupPhoto) => {
    setSelectedPhoto(photo);
    setPhotoDetailVisible(true);
  };

  const renderPhotoItem = ({ item }: { item: GroupPhoto }) => (
    <TouchableOpacity 
      style={styles.photoItem}
      onPress={() => openPhotoDetail(item)}
    >
      <Image source={{ uri: item.imageUri }} style={styles.photoImage} />
      
      {/* Photo overlay with stats */}
      <View style={styles.photoOverlay}>
        <View style={styles.photoStats}>
          <View style={styles.statItem}>
            <Ionicons name="heart" size={12} color="#fff" />
            <Text style={styles.statText}>{item.likes.length}</Text>
          </View>
          <View style={styles.statItem}>
            <Ionicons name="chatbubble" size={12} color="#fff" />
            <Text style={styles.statText}>{item.comments.length}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderSelectedImage = ({ item }: { item: string }) => (
    <View style={styles.selectedImageContainer}>
      <Image source={{ uri: item }} style={styles.selectedImage} />
      <TouchableOpacity 
        style={styles.removeImageButton}
        onPress={() => setSelectedImages(prev => prev.filter(img => img !== item))}
      >
        <Ionicons name="close-circle" size={24} color="#F44336" />
      </TouchableOpacity>
    </View>
  );

  const renderComment = ({ item }: { item: PhotoComment }) => (
    <View style={styles.commentItem}>
      <Text style={styles.commentUser}>{item.username}</Text>
      <Text style={styles.commentText}>{item.comment}</Text>
      <Text style={styles.commentTime}>
        {new Date(item.commentedAt).toLocaleDateString('vi-VN')}
      </Text>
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
        <Text style={styles.headerTitle}>Thư viện ảnh - {group.name}</Text>
        <TouchableOpacity 
          style={styles.uploadButton}
          onPress={() => setUploadModalVisible(true)}
        >
          <Ionicons name="camera" size={24} color="#2196F3" />
        </TouchableOpacity>
      </View>

      {/* Photos Grid */}
      <FlatList
        data={photos.sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime())}
        keyExtractor={(item) => item.id}
        renderItem={renderPhotoItem}
        numColumns={3}
        contentContainerStyle={styles.photosGrid}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="images-outline" size={60} color="#ccc" />
            <Text style={styles.emptyStateText}>Chưa có ảnh nào</Text>
            <Text style={styles.emptyStateSubtext}>Upload ảnh đầu tiên cho nhóm</Text>
          </View>
        }
      />

      {/* Photo Detail Modal */}
      <Modal
        visible={photoDetailVisible}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setPhotoDetailVisible(false)}
      >
        {selectedPhoto && (
          <View style={styles.photoDetailContainer}>
            {/* Header */}
            <View style={styles.photoDetailHeader}>
              <TouchableOpacity onPress={() => setPhotoDetailVisible(false)}>
                <Ionicons name="arrow-back" size={24} color="#333" />
              </TouchableOpacity>
              <View style={styles.photoDetailInfo}>
                <Text style={styles.photoDetailUploader}>{selectedPhoto.username}</Text>
                <Text style={styles.photoDetailDate}>
                  {new Date(selectedPhoto.uploadedAt).toLocaleDateString('vi-VN')}
                </Text>
              </View>
            </View>

            {/* Photo */}
            <View style={styles.photoDetailImageContainer}>
              <Image 
                source={{ uri: selectedPhoto.imageUri }} 
                style={styles.photoDetailImage}
                resizeMode="contain"
              />
            </View>

            {/* Actions */}
            <View style={styles.photoDetailActions}>
              <TouchableOpacity 
                style={styles.actionButton}
                onPress={() => handleLikePhoto(selectedPhoto.id)}
              >
                <Ionicons 
                  name={selectedPhoto.likes.includes(user?.id || '') ? "heart" : "heart-outline"}
                  size={24} 
                  color={selectedPhoto.likes.includes(user?.id || '') ? "#F44336" : "#666"}
                />
                <Text style={styles.actionText}>{selectedPhoto.likes.length}</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.actionButton}>
                <Ionicons name="chatbubble-outline" size={24} color="#666" />
                <Text style={styles.actionText}>{selectedPhoto.comments.length}</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.actionButton}>
                <Ionicons name="share-outline" size={24} color="#666" />
              </TouchableOpacity>
            </View>

            {/* Description */}
            {selectedPhoto.description && (
              <View style={styles.photoDescription}>
                <Text style={styles.descriptionText}>{selectedPhoto.description}</Text>
              </View>
            )}

            {/* Comments */}
            <View style={styles.commentsSection}>
              <Text style={styles.commentsTitle}>Bình luận ({selectedPhoto.comments.length})</Text>
              <FlatList
                data={selectedPhoto.comments}
                keyExtractor={(item) => item.id}
                renderItem={renderComment}
                style={styles.commentsList}
              />
              
              {/* Add Comment */}
              <View style={styles.addCommentContainer}>
                <TextInput
                  style={styles.commentInput}
                  placeholder="Thêm bình luận..."
                  onSubmitEditing={(e) => {
                    handleAddComment(selectedPhoto.id, e.nativeEvent.text);
                    // Clear the input after submitting
                  }}
                />
              </View>
            </View>
          </View>
        )}
      </Modal>

      {/* Upload Photos Modal */}
      <Modal
        visible={uploadModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setUploadModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Upload ảnh</Text>
              <TouchableOpacity onPress={() => setUploadModalVisible(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>

            <View style={styles.modalContent}>
              {/* Image Selection */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Chọn ảnh *</Text>
                <TouchableOpacity 
                  style={styles.imageSelector}
                  onPress={handleSelectImages}
                >
                  <Ionicons name="camera" size={24} color="#666" />
                  <Text style={styles.imageSelectorText}>
                    {selectedImages.length === 0 
                      ? 'Chọn ảnh từ camera hoặc thư viện'
                      : `Đã chọn ${selectedImages.length} ảnh`
                    }
                  </Text>
                </TouchableOpacity>

                {selectedImages.length > 0 && (
                  <FlatList
                    data={selectedImages}
                    keyExtractor={(item, index) => index.toString()}
                    renderItem={renderSelectedImage}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={styles.selectedImagesList}
                  />
                )}
              </View>

              {/* Description */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Mô tả</Text>
                <TextInput
                  style={[styles.textInput, styles.textArea]}
                  placeholder="Mô tả về ảnh..."
                  value={uploadForm.description}
                  onChangeText={(text) => setUploadForm(prev => ({ ...prev, description: text }))}
                  multiline
                  numberOfLines={3}
                />
              </View>

              {/* Actions */}
              <View style={styles.modalActions}>
                <TouchableOpacity 
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => setUploadModalVisible(false)}
                >
                  <Text style={styles.cancelButtonText}>Hủy</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[styles.modalButton, styles.uploadButtonModal]}
                  onPress={handleUploadPhotos}
                  disabled={loading || selectedImages.length === 0}
                >
                  <Text style={styles.uploadButtonText}>
                    {loading ? 'Đang upload...' : 'Upload'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  actionButton: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
    marginRight: 20,
  },
  actionText: {
    color: '#666',
    fontSize: 14,
  },
  addCommentContainer: {
    backgroundColor: '#fff',
    borderTopColor: '#eee',
    borderTopWidth: 1,
    padding: 20,
  },
  cancelButton: {
    backgroundColor: '#f0f0f0',
  },
  cancelButtonText: {
    color: '#666',
    fontWeight: '500',
  },
  commentInput: {
    borderColor: '#ddd',
    borderRadius: 20,
    borderWidth: 1,
    fontSize: 16,
    maxHeight: 100,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  commentItem: {
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: 8,
    padding: 12,
  },
  commentText: {
    color: '#666',
    fontSize: 14,
    lineHeight: 20,
    marginTop: 4,
  },
  commentTime: {
    color: '#999',
    fontSize: 12,
    marginTop: 4,
  },
  commentUser: {
    color: '#333',
    fontSize: 14,
    fontWeight: '600',
  },
  commentsList: {
    flex: 1,
    paddingHorizontal: 20,
  },
  commentsSection: {
    backgroundColor: '#f8f9fa',
    flex: 1,
  },
  commentsTitle: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
    padding: 20,
    paddingBottom: 10,
  },
  container: {
    backgroundColor: '#f8f9fa',
    flex: 1,
  },
  descriptionText: {
    color: '#333',
    fontSize: 16,
    lineHeight: 22,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
    width: width - 40,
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
  imageSelector: {
    alignItems: 'center',
    borderColor: '#ddd',
    borderRadius: 8,
    borderStyle: 'dashed',
    borderWidth: 2,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    paddingVertical: 20,
  },
  imageSelectorText: {
    color: '#666',
    fontSize: 16,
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
  loadingContainer: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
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
  photoDescription: {
    borderBottomColor: '#eee',
    borderBottomWidth: 1,
    padding: 20,
  },
  photoDetailActions: {
    borderBottomColor: '#eee',
    borderBottomWidth: 1,
    flexDirection: 'row',
    padding: 20,
  },
  photoDetailContainer: {
    backgroundColor: '#fff',
    flex: 1,
  },
  photoDetailDate: {
    color: '#666',
    fontSize: 14,
  },
  photoDetailHeader: {
    alignItems: 'center',
    borderBottomColor: '#eee',
    borderBottomWidth: 1,
    flexDirection: 'row',
    padding: 20,
  },
  photoDetailImage: {
    height: '100%',
    width: '100%',
  },
  photoDetailImageContainer: {
    backgroundColor: '#000',
    flex: 1,
  },
  photoDetailInfo: {
    marginLeft: 16,
  },
  photoDetailUploader: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
  },
  photoImage: {
    height: '100%',
    width: '100%',
  },
  photoItem: {
    borderRadius: 8,
    height: photoSize,
    marginBottom: 10,
    marginRight: 10,
    overflow: 'hidden',
    position: 'relative',
    width: photoSize,
  },
  photoOverlay: {
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    bottom: 0,
    left: 0,
    padding: 8,
    position: 'absolute',
    right: 0,
  },
  photoStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  photosGrid: {
    padding: 20,
  },
  removeImageButton: {
    position: 'absolute',
    right: -8,
    top: -8,
  },
  selectedImage: {
    borderRadius: 8,
    height: 60,
    width: 60,
  },
  selectedImageContainer: {
    marginRight: 8,
    position: 'relative',
  },
  selectedImagesList: {
    marginTop: 10,
  },
  statItem: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
  },
  statText: {
    color: '#fff',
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
  uploadButton: {
    padding: 8,
  },
  uploadButtonModal: {
    backgroundColor: '#2196F3',
  },
  uploadButtonText: {
    color: '#fff',
    fontWeight: '500',
  },
});

export default GroupPhotosScreen;