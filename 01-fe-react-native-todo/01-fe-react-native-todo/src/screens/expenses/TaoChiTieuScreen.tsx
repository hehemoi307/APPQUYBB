import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  Platform,
  Modal,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';

import { Expense, ExpenseStackParamList, Trip, ExpenseCategory } from '../../types';
import { saveExpense, generateId, loadTrips } from '../../services/storageService';
import { formatDate, formatCurrency, loadExpenseCategories } from '../../utils/tripUtils';
import { COLORS } from '../../utils/constants';
import LoadingScreen from '../../components/LoadingScreen';

type Props = {
  navigation: StackNavigationProp<ExpenseStackParamList, 'TaoChiTieu'>;
  route: RouteProp<ExpenseStackParamList, 'TaoChiTieu'>;
};

const CreateExpenseScreen: React.FC<Props> = ({ navigation, route }) => {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState(new Date());
  const [selectedCategory, setSelectedCategory] = useState<ExpenseCategory | null>(null);
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showTripModal, setShowTripModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  
  const [trips, setTrips] = useState<Trip[]>([]);
  const [categories, setCategories] = useState<ExpenseCategory[]>([]);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      const [tripsData, categoriesData] = await Promise.all([
        loadTrips(),
        loadExpenseCategories(),
      ]);
      
      setTrips(tripsData);
      setCategories([...categoriesData.expense]);
      
      // Auto-select trip if passed from params
      if (route.params?.tripId) {
        const trip = tripsData.find(t => t.id === route.params.tripId);
        if (trip) {
          setSelectedTrip(trip);
        }
      }
      
      // Auto-select first category
      if (categoriesData.expense.length > 0) {
        setSelectedCategory(categoriesData.expense[0]);
      }
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể tải dữ liệu');
    } finally {
      setInitialLoading(false);
    }
  };

  const validateForm = () => {
    const errors: string[] = [];

    if (!title.trim()) {
      errors.push('Vui lòng nhập tiêu đề chi tiêu');
    } else if (title.trim().length < 3) {
      errors.push('Tiêu đề phải có ít nhất 3 ký tự');
    }

    if (!amount.trim()) {
      errors.push('Vui lòng nhập số tiền');
    } else {
      const amountNumber = Number(amount);
      if (isNaN(amountNumber) || amountNumber <= 0) {
        errors.push('Số tiền phải là số dương');
      } else if (amountNumber > 1000000000) {
        errors.push('Số tiền quá lớn');
      }
    }

    if (!selectedCategory) {
      errors.push('Vui lòng chọn danh mục chi tiêu');
    }

    if (!selectedTrip) {
      errors.push('Vui lòng chọn chuyến đi');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  };

  const handleSave = async () => {
    const validation = validateForm();
    
    if (!validation.isValid) {
      Alert.alert('Lỗi nhập liệu', validation.errors.join('\n'));
      return;
    }

    if (!selectedCategory || !selectedTrip) {
      return;
    }

    setLoading(true);

    try {
      const newExpense: Expense = {
        id: generateId(),
        tripId: selectedTrip.id,
        category: selectedCategory,
        title: title.trim(),
        amount: Number(amount),
        currency: 'VND',
        date,
        description: description.trim(),
        location: location.trim(),
        createdAt: new Date(),
      };

      await saveExpense(newExpense);
      Alert.alert('Thành công', 'Đã thêm chi tiêu mới', [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể lưu chi tiêu');
    } finally {
      setLoading(false);
    }
  };

  const onDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  const renderCategoryModal = () => (
    <Modal
      visible={showCategoryModal}
      transparent={true}
      animationType="slide"
      onRequestClose={() => setShowCategoryModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Chọn danh mục</Text>
            <TouchableOpacity onPress={() => setShowCategoryModal(false)}>
              <Ionicons name="close" size={24} color={COLORS.textPrimary} />
            </TouchableOpacity>
          </View>
          <ScrollView>
            {categories.map((category) => (
              <TouchableOpacity
                key={category.id}
                style={[
                  styles.categoryItem,
                  selectedCategory?.id === category.id && styles.selectedCategoryItem
                ]}
                onPress={() => {
                  setSelectedCategory(category);
                  setShowCategoryModal(false);
                }}
              >
                <View style={[styles.categoryIcon, { backgroundColor: category.color }]}>
                  <Ionicons name={category.icon as any} size={24} color="#fff" />
                </View>
                <Text style={styles.categoryName}>{category.name}</Text>
                {selectedCategory?.id === category.id && (
                  <Ionicons name="checkmark" size={20} color={COLORS.primary} />
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  const renderTripModal = () => (
    <Modal
      visible={showTripModal}
      transparent={true}
      animationType="slide"
      onRequestClose={() => setShowTripModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Chọn chuyến đi</Text>
            <TouchableOpacity onPress={() => setShowTripModal(false)}>
              <Ionicons name="close" size={24} color={COLORS.textPrimary} />
            </TouchableOpacity>
          </View>
          <ScrollView>
            {trips.map((trip) => (
              <TouchableOpacity
                key={trip.id}
                style={[
                  styles.tripItem,
                  selectedTrip?.id === trip.id && styles.selectedTripItem
                ]}
                onPress={() => {
                  setSelectedTrip(trip);
                  setShowTripModal(false);
                }}
              >
                <View style={styles.tripInfo}>
                  <Text style={styles.tripTitle}>{trip.title}</Text>
                  <Text style={styles.tripDestination}>{trip.destination}</Text>
                </View>
                {selectedTrip?.id === trip.id && (
                  <Ionicons name="checkmark" size={20} color={COLORS.primary} />
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  if (initialLoading) {
    return <LoadingScreen message="Đang tải dữ liệu..." />;
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.form}>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Tiêu đề chi tiêu *</Text>
          <TextInput
            style={styles.input}
            placeholder="Ví dụ: Ăn trưa tại nhà hàng ABC"
            value={title}
            onChangeText={setTitle}
            maxLength={100}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Số tiền (VNĐ) *</Text>
          <TextInput
            style={styles.input}
            placeholder="150000"
            value={amount}
            onChangeText={setAmount}
            keyboardType="numeric"
          />
          {amount && !isNaN(Number(amount)) && Number(amount) > 0 && (
            <Text style={styles.amountPreview}>
              {formatCurrency(Number(amount))}
            </Text>
          )}
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Danh mục *</Text>
          <TouchableOpacity
            style={styles.selectButton}
            onPress={() => setShowCategoryModal(true)}
          >
            {selectedCategory ? (
              <View style={styles.selectedItem}>
                <View style={[styles.categoryIconSmall, { backgroundColor: selectedCategory.color }]}>
                  <Ionicons name={selectedCategory.icon as any} size={16} color="#fff" />
                </View>
                <Text style={styles.selectedText}>{selectedCategory.name}</Text>
              </View>
            ) : (
              <Text style={styles.placeholder}>Chọn danh mục</Text>
            )}
            <Ionicons name="chevron-down" size={20} color={COLORS.textSecondary} />
          </TouchableOpacity>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Chuyến đi *</Text>
          <TouchableOpacity
            style={styles.selectButton}
            onPress={() => setShowTripModal(true)}
          >
            {selectedTrip ? (
              <View style={styles.selectedItem}>
                <Text style={styles.selectedText}>{selectedTrip.title}</Text>
              </View>
            ) : (
              <Text style={styles.placeholder}>Chọn chuyến đi</Text>
            )}
            <Ionicons name="chevron-down" size={20} color={COLORS.textSecondary} />
          </TouchableOpacity>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Ngày chi tiêu</Text>
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setShowDatePicker(true)}
          >
            <Ionicons name="calendar" size={20} color={COLORS.primary} />
            <Text style={styles.dateText}>{formatDate(date)}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Địa điểm</Text>
          <TextInput
            style={styles.input}
            placeholder="Ví dụ: Nhà hàng ABC, 123 Đường XYZ"
            value={location}
            onChangeText={setLocation}
            maxLength={200}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Ghi chú</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Mô tả chi tiết về khoản chi tiêu này..."
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
            maxLength={500}
          />
        </View>

        {showDatePicker && (
          <DateTimePicker
            value={date}
            mode="date"
            display="default"
            onChange={onDateChange}
            maximumDate={new Date()}
          />
        )}

        <TouchableOpacity
          style={[styles.saveButton, loading && styles.disabledButton]}
          onPress={handleSave}
          disabled={loading}
        >
          <Text style={styles.saveButtonText}>
            {loading ? 'Đang lưu...' : 'Thêm chi tiêu'}
          </Text>
        </TouchableOpacity>
      </View>

      {renderCategoryModal()}
      {renderTripModal()}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  amountPreview: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
  },
  categoryIcon: {
    alignItems: 'center',
    borderRadius: 20,
    height: 40,
    justifyContent: 'center',
    marginRight: 12,
    width: 40,
  },
  categoryIconSmall: {
    alignItems: 'center',
    borderRadius: 12,
    height: 24,
    justifyContent: 'center',
    marginRight: 12,
    width: 24,
  },
  categoryItem: {
    alignItems: 'center',
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  categoryName: {
    color: COLORS.textPrimary,
    flex: 1,
    fontSize: 16,
  },
  container: {
    backgroundColor: COLORS.background,
    flex: 1,
  },
  dateButton: {
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  dateText: {
    color: COLORS.textPrimary,
    fontSize: 16,
    marginLeft: 12,
  },
  disabledButton: {
    backgroundColor: COLORS.textTertiary,
  },
  form: {
    padding: 16,
  },
  input: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderRadius: 8,
    borderWidth: 1,
    color: COLORS.textPrimary,
    fontSize: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: '80%',
  },
  modalHeader: {
    alignItems: 'center',
    borderBottomColor: COLORS.border,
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
    color: COLORS.textPrimary,
    fontSize: 18,
    fontWeight: '600',
  },
  placeholder: {
    color: COLORS.textTertiary,
    fontSize: 16,
  },
  saveButton: {
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    marginTop: 20,
    paddingVertical: 16,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  selectButton: {
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  selectedCategoryItem: {
    backgroundColor: COLORS.background,
  },
  selectedItem: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  selectedText: {
    color: COLORS.textPrimary,
    fontSize: 16,
  },
  selectedTripItem: {
    backgroundColor: COLORS.background,
  },
  textArea: {
    minHeight: 100,
  },
  tripDestination: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginTop: 2,
  },
  tripInfo: {
    flex: 1,
  },
  tripItem: {
    alignItems: 'center',
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  tripTitle: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '600',
  },
});

export default CreateExpenseScreen;