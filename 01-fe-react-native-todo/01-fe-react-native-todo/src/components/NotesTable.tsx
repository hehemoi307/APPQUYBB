import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Modal,
  Alert,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Ionicons } from '@expo/vector-icons';
import { 
  NoteItem, 
  loadNotes, 
  addNote, 
  updateNote, 
  deleteNote, 
  searchNotes, 
  filterNotes,
  sortNotes 
} from '../services/StorageService';

interface NotesTableProps {
  tripId: string;
  visible: boolean;
  onClose: () => void;
}

const NotesTable: React.FC<NotesTableProps> = ({ tripId, visible, onClose }) => {
  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingNote, setEditingNote] = useState<NoteItem | null>(null);
  const [newNote, setNewNote] = useState({
    title: '',
    content: '',
    category: 'general',
    priority: 'medium' as 'low' | 'medium' | 'high'
  });



  const categories = [
    { value: 'general', label: 'Tổng quát', icon: 'document-text', color: '#2196F3' },
    { value: 'transport', label: 'Di chuyển', icon: 'car', color: '#FF9800' },
    { value: 'accommodation', label: 'Lưu trú', icon: 'bed', color: '#9C27B0' },
    { value: 'food', label: 'Ăn uống', icon: 'restaurant', color: '#4CAF50' },
    { value: 'activity', label: 'Hoạt động', icon: 'location', color: '#F44336' },
    { value: 'shopping', label: 'Mua sắm', icon: 'bag', color: '#795548' },
    { value: 'emergency', label: 'Khẩn cấp', icon: 'warning', color: '#E91E63' },
  ];

  const priorities = [
    { value: 'low', label: 'Thấp', color: '#4CAF50' },
    { value: 'medium', label: 'Trung bình', color: '#FF9800' },
    { value: 'high', label: 'Cao', color: '#F44336' },
  ];

  // Mock data initialization
  useEffect(() => {
    if (visible && notes.length === 0) {
      const mockNotes: NoteItem[] = [
        {
          id: '1',
          title: 'Danh sách đồ cần mang',
          content: 'Quần áo, giày dép, kem chống nắng, thuốc cần thiết',
          category: 'general',
          priority: 'high',
          createdAt: new Date('2025-10-10'),
          updatedAt: new Date('2025-10-10'),
        },
        {
          id: '2',
          title: 'Địa chỉ khách sạn',
          content: 'Vinpearl Luxury Da Nang - 16 Võ Nguyên Giáp, Khương Mỹ, Ngũ Hành Sơn',
          category: 'accommodation',
          priority: 'high',
          createdAt: new Date('2025-10-11'),
          updatedAt: new Date('2025-10-11'),
        },
        {
          id: '3',
          title: 'Nhà hàng nổi tiếng',
          content: 'Madame Lân - Bánh xèo, Bè Thui - Thịt nướng, Quan Bui - Món Việt',
          category: 'food',
          priority: 'medium',
          createdAt: new Date('2025-10-12'),
          updatedAt: new Date('2025-10-12'),
        }
      ];
      setNotes(mockNotes);
    }
  }, [visible]);

  const handleAddNote = () => {
    if (!newNote.title.trim() || !newNote.content.trim()) {
      Alert.alert('Lỗi', 'Vui lòng điền đầy đủ tiêu đề và nội dung');
      return;
    }

    const note: NoteItem = {
      id: Date.now().toString(),
      title: newNote.title,
      content: newNote.content,
      category: newNote.category,
      priority: newNote.priority,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    setNotes([...notes, note]);
    setNewNote({ title: '', content: '', category: 'general', priority: 'medium' });
    setShowAddModal(false);
    Alert.alert('Thành công', 'Đã thêm ghi chú mới!');
  };

  const handleEditNote = (note: NoteItem) => {
    setEditingNote(note);
    setNewNote({
      title: note.title,
      content: note.content,
      category: note.category,
      priority: note.priority,
    });
    setShowAddModal(true);
  };

  const handleUpdateNote = () => {
    if (!editingNote || !newNote.title.trim() || !newNote.content.trim()) {
      Alert.alert('Lỗi', 'Vui lòng điền đầy đủ tiêu đề và nội dung');
      return;
    }

    const updatedNote: NoteItem = {
      ...editingNote,
      title: newNote.title,
      content: newNote.content,
      category: newNote.category,
      priority: newNote.priority,
      updatedAt: new Date(),
    };

    setNotes(notes.map(note => note.id === editingNote.id ? updatedNote : note));
    setEditingNote(null);
    setNewNote({ title: '', content: '', category: 'general', priority: 'medium' });
    setShowAddModal(false);
    Alert.alert('Thành công', 'Đã cập nhật ghi chú!');
  };

  const handleDeleteNote = (noteId: string) => {
    Alert.alert(
      'Xác nhận xóa',
      'Bạn có chắc chắn muốn xóa ghi chú này?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: () => {
            setNotes(notes.filter(note => note.id !== noteId));
            Alert.alert('Thành công', 'Đã xóa ghi chú!');
          }
        }
      ]
    );
  };

  const getCategoryInfo = (category: string) => {
    return categories.find(cat => cat.value === category) || categories[0];
  };

  const getPriorityInfo = (priority: string) => {
    return priorities.find(p => p.value === priority) || priorities[1];
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color="#666" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Bảng Ghi Chú</Text>
          <TouchableOpacity 
            onPress={() => setShowAddModal(true)} 
            style={styles.addButton}
          >
            <Ionicons name="add" size={24} color="#2196F3" />
          </TouchableOpacity>
        </View>

        {/* Notes List */}
        <ScrollView style={styles.notesList}>
          {notes.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="document-text-outline" size={64} color="#ccc" />
              <Text style={styles.emptyText}>Chưa có ghi chú nào</Text>
              <TouchableOpacity 
                style={styles.emptyButton}
                onPress={() => setShowAddModal(true)}
              >
                <Text style={styles.emptyButtonText}>Thêm ghi chú đầu tiên</Text>
              </TouchableOpacity>
            </View>
          ) : (
            notes.map((note) => {
              const categoryInfo = getCategoryInfo(note.category);
              const priorityInfo = getPriorityInfo(note.priority);
              
              return (
                <View key={note.id} style={styles.noteCard}>
                  {/* Note Header */}
                  <View style={styles.noteHeader}>
                    <View style={styles.noteHeaderLeft}>
                      <View style={[styles.categoryIcon, { backgroundColor: categoryInfo.color }]}>
                        <Ionicons name={categoryInfo.icon as any} size={16} color="white" />
                      </View>
                      <View>
                        <Text style={styles.noteTitle}>{note.title}</Text>
                        <Text style={styles.noteCategory}>{categoryInfo.label}</Text>
                      </View>
                    </View>
                    
                    <View style={styles.noteActions}>
                      <View style={[styles.priorityBadge, { backgroundColor: priorityInfo.color }]}>
                        <Text style={styles.priorityText}>{priorityInfo.label}</Text>
                      </View>
                      <TouchableOpacity
                        onPress={() => handleEditNote(note)}
                        style={styles.actionButton}
                      >
                        <Ionicons name="pencil" size={16} color="#666" />
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => handleDeleteNote(note.id)}
                        style={styles.actionButton}
                      >
                        <Ionicons name="trash" size={16} color="#F44336" />
                      </TouchableOpacity>
                    </View>
                  </View>

                  {/* Note Content */}
                  <Text style={styles.noteContent}>{note.content}</Text>
                  
                  {/* Note Footer */}
                  <View style={styles.noteFooter}>
                    <Text style={styles.noteDate}>
                      Tạo: {formatDate(note.createdAt)}
                    </Text>
                    {note.updatedAt.getTime() !== note.createdAt.getTime() && (
                      <Text style={styles.noteDate}>
                        Sửa: {formatDate(note.updatedAt)}
                      </Text>
                    )}
                  </View>
                </View>
              );
            })
          )}
        </ScrollView>

        {/* Add/Edit Modal */}
        <Modal visible={showAddModal} animationType="slide" transparent>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  {editingNote ? 'Sửa Ghi Chú' : 'Thêm Ghi Chú Mới'}
                </Text>
                <TouchableOpacity 
                  onPress={() => {
                    setShowAddModal(false);
                    setEditingNote(null);
                    setNewNote({ title: '', content: '', category: 'general', priority: 'medium' });
                  }}
                >
                  <Ionicons name="close" size={24} color="#666" />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.modalForm}>
                {/* Title Input */}
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Tiêu đề</Text>
                  <TextInput
                    style={styles.textInput}
                    value={newNote.title}
                    onChangeText={(text) => setNewNote({...newNote, title: text})}
                    placeholder="Nhập tiêu đề ghi chú..."
                    maxLength={100}
                  />
                </View>

                {/* Category Selection */}
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Danh mục</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <View style={styles.categoryList}>
                      {categories.map((category) => (
                        <TouchableOpacity
                          key={category.value}
                          style={[
                            styles.categoryOption,
                            { backgroundColor: category.color },
                            newNote.category === category.value && styles.categorySelected
                          ]}
                          onPress={() => setNewNote({...newNote, category: category.value})}
                        >
                          <Ionicons name={category.icon as any} size={16} color="white" />
                          <Text style={styles.categoryOptionText}>{category.label}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </ScrollView>
                </View>

                {/* Priority Selection */}
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Độ ưu tiên</Text>
                  <View style={styles.priorityList}>
                    {priorities.map((priority) => (
                      <TouchableOpacity
                        key={priority.value}
                        style={[
                          styles.priorityOption,
                          { borderColor: priority.color },
                          newNote.priority === priority.value && { backgroundColor: priority.color }
                        ]}
                        onPress={() => setNewNote({...newNote, priority: priority.value as 'low' | 'medium' | 'high'})}
                      >
                        <Text style={[
                          styles.priorityOptionText,
                          newNote.priority === priority.value && styles.priorityOptionTextSelected
                        ]}>
                          {priority.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                {/* Content Input */}
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Nội dung</Text>
                  <TextInput
                    style={[styles.textInput, styles.textArea]}
                    value={newNote.content}
                    onChangeText={(text) => setNewNote({...newNote, content: text})}
                    placeholder="Nhập nội dung ghi chú..."
                    multiline
                    numberOfLines={6}
                    textAlignVertical="top"
                  />
                </View>

                {/* Action Buttons */}
                <View style={styles.modalActions}>
                  <TouchableOpacity
                    style={[styles.modalButton, styles.cancelButton]}
                    onPress={() => {
                      setShowAddModal(false);
                      setEditingNote(null);
                      setNewNote({ title: '', content: '', category: 'general', priority: 'medium' });
                    }}
                  >
                    <Text style={styles.cancelButtonText}>Hủy</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={[styles.modalButton, styles.saveButton]}
                    onPress={editingNote ? handleUpdateNote : handleAddNote}
                  >
                    <Text style={styles.saveButtonText}>
                      {editingNote ? 'Cập nhật' : 'Thêm mới'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </View>
          </View>
        </Modal>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  actionButton: {
    padding: 6,
  },
  addButton: {
    padding: 8,
  },
  cancelButton: {
    backgroundColor: '#f5f5f5',
    borderColor: '#ddd',
    borderWidth: 1,
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '500',
  },
  categoryIcon: {
    alignItems: 'center',
    borderRadius: 16,
    height: 32,
    justifyContent: 'center',
    marginRight: 12,
    width: 32,
  },
  categoryList: {
    flexDirection: 'row',
    gap: 8,
  },
  categoryOption: {
    alignItems: 'center',
    borderRadius: 16,
    flexDirection: 'row',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  categoryOptionText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '500',
  },
  categorySelected: {
    opacity: 0.8,
    transform: [{ scale: 0.95 }],
  },
  closeButton: {
    padding: 8,
  },
  container: {
    backgroundColor: '#f5f5f5',
    flex: 1,
  },
  emptyButton: {
    backgroundColor: '#2196F3',
    borderRadius: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  emptyButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    color: '#666',
    fontSize: 16,
    marginBottom: 24,
    marginTop: 16,
  },
  header: {
    alignItems: 'center',
    backgroundColor: 'white',
    borderBottomColor: '#e0e0e0',
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerTitle: {
    color: '#333',
    fontSize: 18,
    fontWeight: '600',
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    color: '#333',
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
    marginTop: 20,
  },
  modalButton: {
    alignItems: 'center',
    borderRadius: 8,
    flex: 1,
    paddingVertical: 12,
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 12,
    maxHeight: '80%',
    width: '90%',
  },
  modalForm: {
    padding: 16,
  },
  modalHeader: {
    alignItems: 'center',
    borderBottomColor: '#e0e0e0',
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
  },
  modalOverlay: {
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    flex: 1,
    justifyContent: 'center',
  },
  modalTitle: {
    color: '#333',
    fontSize: 18,
    fontWeight: '600',
  },
  noteActions: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  noteCard: {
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
  noteCategory: {
    color: '#666',
    fontSize: 12,
  },
  noteContent: {
    color: '#444',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  noteDate: {
    color: '#999',
    fontSize: 11,
  },
  noteFooter: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  noteHeader: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  noteHeaderLeft: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
  },
  noteTitle: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  notesList: {
    flex: 1,
    padding: 16,
  },
  priorityBadge: {
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  priorityList: {
    flexDirection: 'row',
    gap: 8,
  },
  priorityOption: {
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  priorityOptionText: {
    fontSize: 14,
    fontWeight: '500',
  },
  priorityOptionTextSelected: {
    color: 'white',
  },
  priorityText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '500',
  },
  saveButton: {
    backgroundColor: '#2196F3',
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  textArea: {
    height: 100,
  },
  textInput: {
    backgroundColor: '#f9f9f9',
    borderColor: '#ddd',
    borderRadius: 8,
    borderWidth: 1,
    fontSize: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  toast: {
    backgroundColor: '#4CAF50',
    borderRadius: 25,
    elevation: 5,
    paddingHorizontal: 20,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  toastContainer: {
    alignItems: 'center',
    left: 0,
    position: 'absolute',
    right: 0,
    top: 100,
    zIndex: 1000,
  },
  toastText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
});

export default NotesTable;