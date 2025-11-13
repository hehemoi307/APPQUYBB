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
  RefreshControl,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import { 
  NoteItem, 
  RichContent,
  loadNotes, 
  addNote, 
  updateNote, 
  deleteNote, 
  searchNotes, 
  filterNotes,
  sortNotes 
} from '../services/storageService';

interface NotesTableProps {
  tripId: string;
  visible: boolean;
  onClose: () => void;
}

const NotesTable: React.FC<NotesTableProps> = ({ tripId, visible, onClose }) => {
  const { theme, isDark, setThemeMode, themeMode } = useTheme();
  
  const toggleTheme = () => {
    if (themeMode === 'light') setThemeMode('dark');
    else if (themeMode === 'dark') setThemeMode('auto');
    else setThemeMode('light');
  };

  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [filteredNotes, setFilteredNotes] = useState<NoteItem[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingNote, setEditingNote] = useState<NoteItem | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  
  // Search and Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'date' | 'title' | 'priority'>('date');
  const [sortAscending, setSortAscending] = useState(false);

  // Form states
  const [newNote, setNewNote] = useState({
    title: '',
    content: '',
    category: 'Ghi chú' as NoteItem['category'],
    priority: 'Trung bình' as NoteItem['priority']
  });

  const [showReminderSection, setShowReminderSection] = useState(false);

  const categories = [
    { value: 'Lịch trình', label: 'Lịch trình', icon: 'calendar', color: '#2196F3' },
    { value: 'Ăn uống', label: 'Ăn uống', icon: 'restaurant', color: '#4CAF50' },
    { value: 'Lưu trú', label: 'Lưu trú', icon: 'bed', color: '#9C27B0' },
    { value: 'Di chuyển', label: 'Di chuyển', icon: 'car', color: '#FF9800' },
    { value: 'Mua sắm', label: 'Mua sắm', icon: 'bag', color: '#795548' },
    { value: 'Ghi chú', label: 'Ghi chú', icon: 'document-text', color: '#607D8B' },
    { value: 'Khác', label: 'Khác', icon: 'ellipsis-horizontal', color: '#E91E63' },
  ];

  const priorities = [
    { value: 'Cao', label: 'Cao', color: '#F44336' },
    { value: 'Trung bình', label: 'Trung bình', color: '#FF9800' },
    { value: 'Thấp', label: 'Thấp', color: '#4CAF50' },
  ];

  // Load notes on component mount
  useEffect(() => {
    if (visible) {
      loadNotesData();
    }
  }, [visible]);

  // Apply search, filter and sort when data changes
  useEffect(() => {
    applyFiltersAndSearch();
  }, [notes, searchQuery, filterCategory, filterPriority, sortBy, sortAscending]);

  const loadNotesData = async () => {
    try {
      const notesData = await loadNotes();
      setNotes(notesData);
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể tải danh sách ghi chú');
    }
  };

  const applyFiltersAndSearch = async () => {
    try {
      let filteredData = notes;

      // Apply search
      if (searchQuery.trim()) {
        filteredData = notes.filter(note =>
          note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          note.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
          note.category.toLowerCase().includes(searchQuery.toLowerCase())
        );
      }

      // Apply category and priority filters
      if (filterCategory !== 'all') {
        filteredData = filteredData.filter(note => note.category === filterCategory);
      }

      if (filterPriority !== 'all') {
        filteredData = filteredData.filter(note => note.priority === filterPriority);
      }

      // Apply sorting
      const sortedData = sortNotes(filteredData, sortBy, sortAscending);
      setFilteredNotes(sortedData);
    } catch (error) {
      console.error('Error applying filters:', error);
      setFilteredNotes(notes);
    }
  };

  const handleAddNote = async () => {
    if (!newNote.title.trim() || !newNote.content.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập đầy đủ tiêu đề và nội dung');
      return;
    }

    try {
      await addNote({
        title: newNote.title,
        content: newNote.content,
        category: newNote.category,
        priority: newNote.priority,
      });

      await loadNotesData();
      setNewNote({
        title: '',
        content: '',
        category: 'Ghi chú',
        priority: 'Trung bình'
      });
      setShowAddModal(false);
      Alert.alert('Thành công', 'Đã thêm ghi chú mới!');
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể thêm ghi chú');
    }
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

  const handleUpdateNote = async () => {
    if (!editingNote) return;
    
    if (!newNote.title.trim() || !newNote.content.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập đầy đủ tiêu đề và nội dung');
      return;
    }

    try {
      await updateNote(editingNote.id, {
        title: newNote.title,
        content: newNote.content,
        category: newNote.category,
        priority: newNote.priority,
      });

      await loadNotesData();
      setEditingNote(null);
      setNewNote({
        title: '',
        content: '',
        category: 'Ghi chú',
        priority: 'Trung bình'
      });
      setShowAddModal(false);
      Alert.alert('Thành công', 'Đã cập nhật ghi chú!');
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể cập nhật ghi chú');
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    Alert.alert(
      'Xác nhận xóa',
      'Bạn có chắc chắn muốn xóa ghi chú này?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteNote(noteId);
              await loadNotesData();
              Alert.alert('Thành công', 'Đã xóa ghi chú!');
            } catch (error) {
              Alert.alert('Lỗi', 'Không thể xóa ghi chú');
            }
          },
        },
      ]
    );
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadNotesData();
    setRefreshing(false);
  };

  const resetFilters = () => {
    setSearchQuery('');
    setFilterCategory('all');
    setFilterPriority('all');
    setSortBy('date');
    setSortAscending(false);
  };

  const getCategoryInfo = (category: string) => {
    return categories.find(cat => cat.value === category) || categories[5]; // Default to 'Ghi chú'
  };

  const getPriorityInfo = (priority: string) => {
    return priorities.find(pri => pri.value === priority) || priorities[1]; // Default to 'Trung bình'
  };

  const closeModal = () => {
    setEditingNote(null);
    setNewNote({
      title: '',
      content: '',
      category: 'Ghi chú',
      priority: 'Trung bình'
    });
    setShowAddModal(false);
  };

  const styles = StyleSheet.create({
    actionButton: {
      marginLeft: 8,
      padding: 6,
    },
    addButton: {
      padding: 8,
    },
    categoryTag: {
      alignItems: 'center',
      backgroundColor: theme.surface,
      borderRadius: 6,
      flexDirection: 'row',
      paddingHorizontal: 8,
      paddingVertical: 4,
    },
    categoryText: {
      fontSize: 12,
      fontWeight: '500',
      marginLeft: 4,
    },
    closeButton: {
      padding: 8,
    },
    container: {
      backgroundColor: theme.surface,
      flex: 1,
    },
    emptyContainer: {
      alignItems: 'center',
      flex: 1,
      justifyContent: 'center',
      paddingVertical: 80,
    },
    emptySubText: {
      color: theme.textMuted,
      fontSize: 14,
      marginTop: 8,
      paddingHorizontal: 32,
      textAlign: 'center',
    },
    emptyText: {
      color: theme.textSecondary,
      fontSize: 18,
      marginTop: 16,
      textAlign: 'center',
    },
    filterItem: {
      alignItems: 'center',
      marginRight: 16,
    },
    filterLabel: {
      color: theme.textSecondary,
      fontSize: 12,
      marginBottom: 4,
    },
    filterRow: {
      alignItems: 'center',
      flexDirection: 'row',
      paddingHorizontal: 16,
    },
    filtersContainer: {
      backgroundColor: theme.card,
      borderBottomColor: theme.border,
      borderBottomWidth: 1,
      paddingVertical: 8,
    },
    header: {
      alignItems: 'center',
      backgroundColor: theme.card,
      borderBottomColor: theme.border,
      borderBottomWidth: 1,
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingTop: 50,
      paddingVertical: 12, // For status bar
    },
    headerActions: {
      alignItems: 'center',
      flexDirection: 'row',
    },
    headerTitle: {
      color: theme.text,
      fontSize: 18,
      fontWeight: '600',
    },
    input: {
      backgroundColor: theme.card,
      borderColor: theme.border,
      borderRadius: 8,
      borderWidth: 1,
      color: theme.text,
      fontSize: 16,
      paddingHorizontal: 12,
      paddingVertical: 12,
    },
    inputGroup: {
      marginBottom: 20,
    },
    inputLabel: {
      color: theme.text,
      fontSize: 14,
      fontWeight: '500',
      marginBottom: 8,
    },
    modalContainer: {
      backgroundColor: theme.card,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      maxHeight: '90%',
    },
    modalContent: {
      paddingHorizontal: 16,
      paddingVertical: 16,
    },
    modalHeader: {
      alignItems: 'center',
      borderBottomColor: theme.border,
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
      color: theme.text,
      fontSize: 18,
      fontWeight: '600',
    },
    noteActions: {
      flexDirection: 'row',
    },
    noteCard: {
      backgroundColor: theme.card,
      borderRadius: 12,
      elevation: 3,
      marginVertical: 8,
      padding: 16,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 3,
    },
    noteContent: {
      color: theme.textSecondary,
      fontSize: 14,
      lineHeight: 20,
      marginBottom: 12,
    },
    noteDate: {
      color: theme.textMuted,
      fontSize: 12,
    },
    noteFooter: {
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    noteHeader: {
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 12,
    },
    noteTitle: {
      color: theme.text,
      fontSize: 16,
      fontWeight: '600',
      marginBottom: 8,
    },
    notesList: {
      flex: 1,
      paddingHorizontal: 16,
    },
    picker: {
      color: theme.text,
      fontSize: 12,
      height: 30,
    },
    pickerContainer: {
      backgroundColor: theme.surface,
      borderRadius: 6,
      minWidth: 100,
    },
    priorityBadge: {
      borderRadius: 12,
      paddingHorizontal: 8,
      paddingVertical: 4,
    },
    priorityText: {
      color: '#fff',
      fontSize: 12,
      fontWeight: '500',
    },
    reminderHeader: {
      alignItems: 'center',
      flexDirection: 'row',
    },
    reminderInfo: {
      color: theme.textSecondary,
      fontSize: 14,
      fontStyle: 'italic',
      textAlign: 'center',
    },
    reminderSection: {
      backgroundColor: theme.surface,
      borderRadius: 8,
      marginTop: 12,
      padding: 12,
    },
    reminderToggle: {
      backgroundColor: theme.surface,
      borderColor: theme.border,
      borderRadius: 8,
      borderWidth: 1,
      marginTop: 16,
      padding: 12,
    },
    reminderToggleText: {
      color: theme.text,
      flex: 1,
      fontSize: 16,
      marginLeft: 8,
    },
    resetButton: {
      alignItems: 'center',
      backgroundColor: theme.surface,
      borderRadius: 4,
      flexDirection: 'row',
      padding: 6,
    },
    resetButtonText: {
      color: '#FF6B6B',
      fontSize: 12,
      marginLeft: 4,
    },
    saveButton: {
      backgroundColor: theme.primary,
      borderRadius: 6,
      paddingHorizontal: 16,
      paddingVertical: 8,
    },
    saveButtonText: {
      color: '#fff',
      fontSize: 16,
      fontWeight: '500',
    },
    searchBar: {
      alignItems: 'center',
      backgroundColor: theme.surface,
      borderRadius: 8,
      flexDirection: 'row',
      paddingHorizontal: 12,
      paddingVertical: 8,
    },
    searchContainer: {
      backgroundColor: theme.card,
      borderBottomColor: theme.border,
      borderBottomWidth: 1,
      paddingHorizontal: 16,
      paddingVertical: 12,
    },
    searchIcon: {
      marginRight: 8,
    },
    searchInput: {
      color: theme.text,
      flex: 1,
      fontSize: 16,
    },
    sortOrderButton: {
      backgroundColor: theme.surface,
      borderRadius: 4,
      marginRight: 8,
      padding: 6,
    },
    textArea: {
      height: 80,
      textAlignVertical: 'top',
    },
    themeButton: {
      marginRight: 8,
      padding: 8,
    },
  });

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="arrow-back" size={24} color={theme.primary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Ghi chú chuyến đi</Text>
          <View style={styles.headerActions}>
            <TouchableOpacity onPress={toggleTheme} style={styles.themeButton}>
              <Ionicons 
                name={isDark ? "sunny" : "moon"} 
                size={20} 
                color={theme.primary} 
              />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setShowAddModal(true)} style={styles.addButton}>
              <Ionicons name="add" size={24} color={theme.primary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <View style={styles.searchBar}>
            <Ionicons name="search" size={20} color={theme.textSecondary} style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Tìm kiếm ghi chú..."
              placeholderTextColor={theme.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Ionicons name="close-circle" size={20} color={theme.textSecondary} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Filters */}
        <View style={styles.filtersContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.filterRow}>
              {/* Category Filter */}
              <View style={styles.filterItem}>
                <Text style={styles.filterLabel}>Danh mục:</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={filterCategory}
                    onValueChange={setFilterCategory}
                    style={styles.picker}
                  >
                    <Picker.Item label="Tất cả" value="all" />
                    {categories.map(category => (
                      <Picker.Item
                        key={category.value}
                        label={category.label}
                        value={category.value}
                      />
                    ))}
                  </Picker>
                </View>
              </View>

              {/* Priority Filter */}
              <View style={styles.filterItem}>
                <Text style={styles.filterLabel}>Ưu tiên:</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={filterPriority}
                    onValueChange={setFilterPriority}
                    style={styles.picker}
                  >
                    <Picker.Item label="Tất cả" value="all" />
                    {priorities.map(priority => (
                      <Picker.Item
                        key={priority.value}
                        label={priority.label}
                        value={priority.value}
                      />
                    ))}
                  </Picker>
                </View>
              </View>

              {/* Sort Options */}
              <View style={styles.filterItem}>
                <Text style={styles.filterLabel}>Sắp xếp:</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={sortBy}
                    onValueChange={setSortBy}
                    style={styles.picker}
                  >
                    <Picker.Item label="Ngày" value="date" />
                    <Picker.Item label="Tiêu đề" value="title" />
                    <Picker.Item label="Ưu tiên" value="priority" />
                  </Picker>
                </View>
              </View>

              <TouchableOpacity
                style={styles.sortOrderButton}
                onPress={() => setSortAscending(!sortAscending)}
              >
                <Ionicons
                  name={sortAscending ? "arrow-up" : "arrow-down"}
                  size={16}
                  color={theme.primary}
                />
              </TouchableOpacity>

              <TouchableOpacity style={styles.resetButton} onPress={resetFilters}>
                <Ionicons name="refresh" size={16} color="#FF6B6B" />
                <Text style={styles.resetButtonText}>Reset</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>

        {/* Notes List */}
        <ScrollView
          style={styles.notesList}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          {filteredNotes.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="document-text-outline" size={64} color={theme.textMuted} />
              <Text style={styles.emptyText}>
                {searchQuery || filterCategory !== 'all' || filterPriority !== 'all'
                  ? 'Không tìm thấy ghi chú nào phù hợp'
                  : 'Chưa có ghi chú nào'}
              </Text>
              <Text style={styles.emptySubText}>
                {searchQuery || filterCategory !== 'all' || filterPriority !== 'all'
                  ? 'Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm'
                  : 'Nhấn nút + để thêm ghi chú đầu tiên'}
              </Text>
            </View>
          ) : (
            filteredNotes.map((note) => {
              const categoryInfo = getCategoryInfo(note.category);
              const priorityInfo = getPriorityInfo(note.priority);
              
              return (
                <View key={note.id} style={styles.noteCard}>
                  <View style={styles.noteHeader}>
                    <View style={styles.categoryTag}>
                      <Ionicons
                        name={categoryInfo.icon as any}
                        size={16}
                        color={categoryInfo.color}
                      />
                      <Text style={[styles.categoryText, { color: categoryInfo.color }]}>
                        {categoryInfo.label}
                      </Text>
                    </View>
                    <View style={styles.noteActions}>
                      <TouchableOpacity
                        onPress={() => handleEditNote(note)}
                        style={styles.actionButton}
                      >
                        <Ionicons name="create-outline" size={18} color={theme.primary} />
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => handleDeleteNote(note.id)}
                        style={styles.actionButton}
                      >
                        <Ionicons name="trash-outline" size={18} color="#FF6B6B" />
                      </TouchableOpacity>
                    </View>
                  </View>
                  
                  <Text style={styles.noteTitle}>{note.title}</Text>
                  <Text style={styles.noteContent}>{note.content}</Text>
                  
                  <View style={styles.noteFooter}>
                    <View style={[styles.priorityBadge, { backgroundColor: priorityInfo.color }]}>
                      <Text style={styles.priorityText}>{priorityInfo.label}</Text>
                    </View>
                    <Text style={styles.noteDate}>
                      {new Date(note.updatedAt).toLocaleDateString('vi-VN')}
                    </Text>
                  </View>
                </View>
              );
            })
          )}
        </ScrollView>

        {/* Add/Edit Modal */}
        <Modal visible={showAddModal} animationType="slide" transparent>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContainer}>
              <View style={styles.modalHeader}>
                <TouchableOpacity onPress={closeModal}>
                  <Ionicons name="close" size={24} color={theme.textSecondary} />
                </TouchableOpacity>
                <Text style={styles.modalTitle}>
                  {editingNote ? 'Sửa ghi chú' : 'Thêm ghi chú mới'}
                </Text>
                <TouchableOpacity
                  onPress={editingNote ? handleUpdateNote : handleAddNote}
                  style={styles.saveButton}
                >
                  <Text style={styles.saveButtonText}>Lưu</Text>
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.modalContent}>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Tiêu đề *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Nhập tiêu đề ghi chú..."
                    placeholderTextColor={theme.textMuted}
                    value={newNote.title}
                    onChangeText={(text) => setNewNote({ ...newNote, title: text })}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Nội dung *</Text>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    placeholder="Nhập nội dung chi tiết..."
                    placeholderTextColor={theme.textMuted}
                    value={newNote.content}
                    onChangeText={(text) => setNewNote({ ...newNote, content: text })}
                    multiline
                    numberOfLines={4}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Danh mục</Text>
                  <View style={styles.pickerContainer}>
                    <Picker
                      selectedValue={newNote.category}
                      onValueChange={(value) => setNewNote({ ...newNote, category: value })}
                      style={styles.picker}
                    >
                      {categories.map(category => (
                        <Picker.Item
                          key={category.value}
                          label={category.label}
                          value={category.value}
                        />
                      ))}
                    </Picker>
                  </View>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Mức độ ưu tiên</Text>
                  <View style={styles.pickerContainer}>
                    <Picker
                      selectedValue={newNote.priority}
                      onValueChange={(value) => setNewNote({ ...newNote, priority: value })}
                      style={styles.picker}
                    >
                      {priorities.map(priority => (
                        <Picker.Item
                          key={priority.value}
                          label={priority.label}
                          value={priority.value}
                        />
                      ))}
                    </Picker>
                  </View>
                </View>

                {/* Reminder Toggle */}
                <TouchableOpacity 
                  style={styles.reminderToggle}
                  onPress={() => setShowReminderSection(!showReminderSection)}
                >
                  <View style={styles.reminderHeader}>
                    <Ionicons name="alarm" size={20} color={theme.primary} />
                    <Text style={styles.reminderToggleText}>Thêm nhắc nhở</Text>
                    <Ionicons 
                      name={showReminderSection ? "chevron-up" : "chevron-down"} 
                      size={20} 
                      color={theme.textSecondary} 
                    />
                  </View>
                </TouchableOpacity>

                {showReminderSection && (
                  <View style={styles.reminderSection}>
                    <Text style={styles.reminderInfo}>
                      💡 Tính năng nhắc nhở sẽ được cập nhật trong phiên bản tiếp theo
                    </Text>
                  </View>
                )}
              </ScrollView>
            </View>
          </View>
        </Modal>
      </View>
    </Modal>
  );
};

export default NotesTable;