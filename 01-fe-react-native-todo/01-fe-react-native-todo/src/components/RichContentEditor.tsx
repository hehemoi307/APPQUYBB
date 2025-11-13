import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  ScrollView,
  TextInput,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';

export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface MediaAttachment {
  id: string;
  uri: string;
  type: 'image' | 'document';
  name: string;
  size?: number;
}

export interface RichContent {
  checklist: ChecklistItem[];
  attachments: MediaAttachment[];
  voiceMemos: string[]; // URIs to voice recordings
}

interface RichContentEditorProps {
  content: RichContent;
  onContentChange: (content: RichContent) => void;
  readOnly?: boolean;
}

const RichContentEditor: React.FC<RichContentEditorProps> = ({
  content,
  onContentChange,
  readOnly = false,
}) => {
  const [showChecklistInput, setShowChecklistInput] = useState(false);
  const [newChecklistItem, setNewChecklistItem] = useState('');

  // Checklist functions
  const addChecklistItem = () => {
    if (newChecklistItem.trim()) {
      const newItem: ChecklistItem = {
        id: Date.now().toString(),
        text: newChecklistItem.trim(),
        completed: false,
      };
      onContentChange({
        ...content,
        checklist: [...content.checklist, newItem],
      });
      setNewChecklistItem('');
      setShowChecklistInput(false);
    }
  };

  const toggleChecklistItem = (id: string) => {
    const updatedChecklist = content.checklist.map(item =>
      item.id === id ? { ...item, completed: !item.completed } : item
    );
    onContentChange({
      ...content,
      checklist: updatedChecklist,
    });
  };

  const deleteChecklistItem = (id: string) => {
    const updatedChecklist = content.checklist.filter(item => item.id !== id);
    onContentChange({
      ...content,
      checklist: updatedChecklist,
    });
  };

  const editChecklistItem = (id: string, newText: string) => {
    const updatedChecklist = content.checklist.map(item =>
      item.id === id ? { ...item, text: newText } : item
    );
    onContentChange({
      ...content,
      checklist: updatedChecklist,
    });
  };

  // Media functions
  const pickImage = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (!permissionResult.granted) {
        Alert.alert('Lỗi', 'Cần quyền truy cập thư viện ảnh để thêm hình ảnh');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
        allowsMultipleSelection: true,
      });

      if (!result.canceled && result.assets) {
        const newAttachments: MediaAttachment[] = result.assets.map((asset, index) => ({
          id: `${Date.now()}_${index}`,
          uri: asset.uri,
          type: 'image' as const,
          name: `image_${Date.now()}_${index}.jpg`,
          size: asset.fileSize,
        }));

        onContentChange({
          ...content,
          attachments: [...content.attachments, ...newAttachments],
        });
      }
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể chọn hình ảnh');
    }
  };

  const takePhoto = async () => {
    try {
      const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
      
      if (!permissionResult.granted) {
        Alert.alert('Lỗi', 'Cần quyền truy cập camera để chụp ảnh');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        const asset = result.assets[0];
        const newAttachment: MediaAttachment = {
          id: Date.now().toString(),
          uri: asset.uri,
          type: 'image',
          name: `photo_${Date.now()}.jpg`,
          size: asset.fileSize,
        };

        onContentChange({
          ...content,
          attachments: [...content.attachments, newAttachment],
        });
      }
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể chụp ảnh');
    }
  };

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
        multiple: true,
      });

      if (!result.canceled && result.assets) {
        const newAttachments: MediaAttachment[] = result.assets.map((asset, index) => ({
          id: `${Date.now()}_${index}`,
          uri: asset.uri,
          type: 'document' as const,
          name: asset.name,
          size: asset.size,
        }));

        onContentChange({
          ...content,
          attachments: [...content.attachments, ...newAttachments],
        });
      }
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể chọn tài liệu');
    }
  };

  const deleteAttachment = (id: string) => {
    Alert.alert(
      'Xóa tệp đính kèm',
      'Bạn có chắc chắn muốn xóa tệp này?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: () => {
            const updatedAttachments = content.attachments.filter(
              attachment => attachment.id !== id
            );
            onContentChange({
              ...content,
              attachments: updatedAttachments,
            });
          },
        },
      ]
    );
  };

  const showMediaOptions = () => {
    Alert.alert(
      'Thêm media',
      'Chọn loại media bạn muốn thêm:',
      [
        { text: 'Hủy', style: 'cancel' },
        { text: 'Chọn từ thư viện', onPress: pickImage },
        { text: 'Chụp ảnh', onPress: takePhoto },
        { text: 'Chọn tài liệu', onPress: pickDocument },
      ]
    );
  };

  const formatFileSize = (bytes?: number): string => {
    if (!bytes) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${Math.round(bytes / 1024)} KB`;
    return `${Math.round(bytes / 1048576)} MB`;
  };

  return (
    <View style={styles.container}>
      {/* Checklist Section */}
      {(content.checklist.length > 0 || !readOnly) && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="checkbox-outline" size={20} color="#4CAF50" />
            <Text style={styles.sectionTitle}>Checklist</Text>
            {!readOnly && (
              <TouchableOpacity
                onPress={() => setShowChecklistInput(true)}
                style={styles.addButton}
              >
                <Ionicons name="add-circle" size={20} color="#4CAF50" />
              </TouchableOpacity>
            )}
          </View>

          {content.checklist.map((item) => (
            <View key={item.id} style={styles.checklistItem}>
              <TouchableOpacity
                onPress={() => !readOnly && toggleChecklistItem(item.id)}
                disabled={readOnly}
              >
                <Ionicons
                  name={item.completed ? "checkbox" : "square-outline"}
                  size={20}
                  color={item.completed ? "#4CAF50" : "#666"}
                />
              </TouchableOpacity>
              <Text
                style={[
                  styles.checklistText,
                  item.completed && styles.checklistTextCompleted,
                ]}
              >
                {item.text}
              </Text>
              {!readOnly && (
                <TouchableOpacity
                  onPress={() => deleteChecklistItem(item.id)}
                  style={styles.deleteButton}
                >
                  <Ionicons name="close-circle" size={16} color="#FF6B6B" />
                </TouchableOpacity>
              )}
            </View>
          ))}

          {showChecklistInput && (
            <View style={styles.checklistInput}>
              <TextInput
                style={styles.input}
                placeholder="Nhập mục checklist..."
                value={newChecklistItem}
                onChangeText={setNewChecklistItem}
                onSubmitEditing={addChecklistItem}
                autoFocus
              />
              <TouchableOpacity onPress={addChecklistItem} style={styles.confirmButton}>
                <Ionicons name="checkmark" size={20} color="#4CAF50" />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  setShowChecklistInput(false);
                  setNewChecklistItem('');
                }}
                style={styles.cancelButton}
              >
                <Ionicons name="close" size={20} color="#FF6B6B" />
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}

      {/* Attachments Section */}
      {(content.attachments.length > 0 || !readOnly) && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="attach" size={20} color="#2196F3" />
            <Text style={styles.sectionTitle}>Tệp đính kèm</Text>
            {!readOnly && (
              <TouchableOpacity onPress={showMediaOptions} style={styles.addButton}>
                <Ionicons name="add-circle" size={20} color="#2196F3" />
              </TouchableOpacity>
            )}
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.attachmentsContainer}>
              {content.attachments.map((attachment) => (
                <View key={attachment.id} style={styles.attachmentItem}>
                  {attachment.type === 'image' ? (
                    <Image source={{ uri: attachment.uri }} style={styles.attachmentImage} />
                  ) : (
                    <View style={styles.documentAttachment}>
                      <Ionicons name="document" size={32} color="#666" />
                    </View>
                  )}
                  <Text style={styles.attachmentName} numberOfLines={2}>
                    {attachment.name}
                  </Text>
                  {attachment.size && (
                    <Text style={styles.attachmentSize}>
                      {formatFileSize(attachment.size)}
                    </Text>
                  )}
                  {!readOnly && (
                    <TouchableOpacity
                      onPress={() => deleteAttachment(attachment.id)}
                      style={styles.attachmentDeleteButton}
                    >
                      <Ionicons name="close-circle" size={16} color="#FF6B6B" />
                    </TouchableOpacity>
                  )}
                </View>
              ))}
            </View>
          </ScrollView>
        </View>
      )}

      {/* Voice Memos Section - Placeholder for future implementation */}
      {content.voiceMemos.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="mic" size={20} color="#FF9800" />
            <Text style={styles.sectionTitle}>Ghi âm ({content.voiceMemos.length})</Text>
          </View>
          <Text style={styles.comingSoon}>Tính năng ghi âm sẽ được thêm trong tương lai</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  addButton: {
    padding: 4,
  },
  attachmentDeleteButton: {
    backgroundColor: '#fff',
    borderRadius: 8,
    position: 'absolute',
    right: -4,
    top: -4,
  },
  attachmentImage: {
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    height: 80,
    width: 80,
  },
  attachmentItem: {
    alignItems: 'center',
    marginRight: 12,
    width: 100,
  },
  attachmentName: {
    color: '#333',
    fontSize: 12,
    marginTop: 4,
    textAlign: 'center',
  },
  attachmentSize: {
    color: '#666',
    fontSize: 10,
    marginTop: 2,
    textAlign: 'center',
  },
  attachmentsContainer: {
    flexDirection: 'row',
  },
  cancelButton: {
    marginLeft: 4,
    padding: 8,
  },
  checklistInput: {
    alignItems: 'center',
    flexDirection: 'row',
    marginTop: 8,
  },
  checklistItem: {
    alignItems: 'center',
    flexDirection: 'row',
    paddingHorizontal: 4,
    paddingVertical: 8,
  },
  checklistText: {
    color: '#333',
    flex: 1,
    fontSize: 14,
    marginLeft: 12,
  },
  checklistTextCompleted: {
    color: '#999',
    textDecorationLine: 'line-through',
  },
  comingSoon: {
    color: '#999',
    fontSize: 14,
    fontStyle: 'italic',
    paddingVertical: 12,
    textAlign: 'center',
  },
  confirmButton: {
    marginLeft: 8,
    padding: 8,
  },
  container: {
    flex: 1,
  },
  deleteButton: {
    padding: 4,
  },
  documentAttachment: {
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderColor: '#e0e0e0',
    borderRadius: 8,
    borderWidth: 1,
    height: 80,
    justifyContent: 'center',
    width: 80,
  },
  input: {
    borderColor: '#ddd',
    borderRadius: 6,
    borderWidth: 1,
    flex: 1,
    fontSize: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  section: {
    marginBottom: 16,
  },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: 8,
  },
  sectionTitle: {
    color: '#333',
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default RichContentEditor;