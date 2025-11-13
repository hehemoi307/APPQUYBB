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
  ActivityIndicator,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';

import { Expense, ExpenseStackParamList, Trip, ExpenseCategory } from '../../types';
import { loadExpense, saveExpense, loadTrips } from '../../services/storageService';
import { formatDate, formatCurrency, loadExpenseCategories } from '../../utils/tripUtils';
import { COLORS } from '../../utils/constants';

type Props = {
  navigation: StackNavigationProp<ExpenseStackParamList, 'SuaChiTieu'>;
  route: RouteProp<ExpenseStackParamList, 'SuaChiTieu'>;
};

const SuaChiTieuScreen: React.FC<Props> = ({ navigation, route }) => {
  const { expenseId } = route.params;
  
  const [chiTieuGoc, setChiTieuGoc] = useState<Expense | null>(null);
  const [tieuDe, setTieuDe] = useState('');
  const [soTien, setSoTien] = useState('');
  const [moTa, setMoTa] = useState('');
  const [viTri, setViTri] = useState('');
  const [ngayThang, setNgayThang] = useState(new Date());
  const [danhMucDaChon, setDanhMucDaChon] = useState<ExpenseCategory | null>(null);
  const [chuyenDiDaChon, setChuyenDiDaChon] = useState<Trip | null>(null);
  const [hienThiChonNgay, setHienThiChonNgay] = useState(false);
  const [hienThiModalDanhMuc, setHienThiModalDanhMuc] = useState(false);
  const [hienThiModalChuyenDi, setHienThiModalChuyenDi] = useState(false);
  const [dangTai, setDangTai] = useState(false);
  const [dangTaiBanDau, setDangTaiBanDau] = useState(true);
  
  const [danhSachChuyenDi, setDanhSachChuyenDi] = useState<Trip[]>([]);
  const [danhSachDanhMuc, setDanhSachDanhMuc] = useState<ExpenseCategory[]>([]);

  useEffect(() => {
    taiDuLieuBanDau();
  }, []);

  const taiDuLieuBanDau = async () => {
    try {
      const [expenseData, tripsData, categoriesData] = await Promise.all([
        loadExpense(expenseId),
        loadTrips(),
        loadExpenseCategories(),
      ]);

      if (!expenseData) {
        Alert.alert('Lỗi', 'Không tìm thấy chi tiêu này', [
          { text: 'OK', onPress: () => navigation.goBack() }
        ]);
        return;
      }

      setChiTieuGoc(expenseData);
      setTieuDe(expenseData.title);
      setSoTien(expenseData.amount.toString());
      setMoTa(expenseData.description || '');
      setViTri(expenseData.location || '');
      setNgayThang(expenseData.date);
      setDanhMucDaChon(expenseData.category);
      
      const trip = tripsData.find(t => t.id === expenseData.tripId);
      setChuyenDiDaChon(trip || null);
      
      setDanhSachChuyenDi(tripsData);
      setDanhSachDanhMuc([...categoriesData.expense]);
      
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể tải dữ liệu');
    } finally {
      setDangTaiBanDau(false);
    }
  };

  const kiemTraForm = () => {
    const errors: string[] = [];

    if (!tieuDe.trim()) {
      errors.push('Vui lòng nhập tiêu đề chi tiêu');
    } else if (tieuDe.trim().length < 3) {
      errors.push('Tiêu đề phải có ít nhất 3 ký tự');
    }

    if (!soTien.trim()) {
      errors.push('Vui lòng nhập số tiền');
    } else {
      const soTienSo = Number(soTien);
      if (isNaN(soTienSo) || soTienSo <= 0) {
        errors.push('Số tiền phải là số dương');
      } else if (soTienSo > 1000000000) {
        errors.push('Số tiền quá lớn');
      }
    }

    if (!danhMucDaChon) {
      errors.push('Vui lòng chọn danh mục chi tiêu');
    }

    if (!chuyenDiDaChon) {
      errors.push('Vui lòng chọn chuyến đi');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  };

  const xuLyLuu = async () => {
    const kiemTraKetQua = kiemTraForm();
    
    if (!kiemTraKetQua.isValid) {
      Alert.alert('Lỗi nhập liệu', kiemTraKetQua.errors.join('\n'));
      return;
    }

    if (!danhMucDaChon || !chuyenDiDaChon || !chiTieuGoc) {
      return;
    }

    setDangTai(true);

    try {
      const chiTieuCapNhat: Expense = {
        ...chiTieuGoc,
        tripId: chuyenDiDaChon.id,
        category: danhMucDaChon,
        title: tieuDe.trim(),
        amount: Number(soTien),
        date: ngayThang,
        description: moTa.trim(),
        location: viTri.trim(),
      };

      await saveExpense(chiTieuCapNhat);
      Alert.alert('Thành công', 'Đã cập nhật chi tiêu', [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể cập nhật chi tiêu');
    } finally {
      setDangTai(false);
    }
  };

  const thayDoiNgay = (event: any, ngayDaChon?: Date) => {
    setHienThiChonNgay(Platform.OS === 'ios');
    if (ngayDaChon) {
      setNgayThang(ngayDaChon);
    }
  };

  const renderCategoryModal = () => (
    <Modal
      visible={hienThiModalDanhMuc}
      transparent={true}
      animationType="slide"
      onRequestClose={() => setHienThiModalDanhMuc(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Chọn danh mục</Text>
            <TouchableOpacity onPress={() => setHienThiModalDanhMuc(false)}>
              <Ionicons name="close" size={24} color={COLORS.textPrimary} />
            </TouchableOpacity>
          </View>
          <ScrollView>
            {danhSachDanhMuc.map((danhMuc) => (
              <TouchableOpacity
                key={danhMuc.id}
                style={[
                  styles.categoryItem,
                  danhMucDaChon?.id === danhMuc.id && styles.selectedCategoryItem
                ]}
                onPress={() => {
                  setDanhMucDaChon(danhMuc);
                  setHienThiModalDanhMuc(false);
                }}
              >
                <View style={[styles.categoryIcon, { backgroundColor: danhMuc.color }]}>
                  <Ionicons name={danhMuc.icon as any} size={24} color="#fff" />
                </View>
                <Text style={styles.categoryName}>{danhMuc.name}</Text>
                {danhMucDaChon?.id === danhMuc.id && (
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
      visible={hienThiModalChuyenDi}
      transparent={true}
      animationType="slide"
      onRequestClose={() => setHienThiModalChuyenDi(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Chọn chuyến đi</Text>
            <TouchableOpacity onPress={() => setHienThiModalChuyenDi(false)}>
              <Ionicons name="close" size={24} color={COLORS.textPrimary} />
            </TouchableOpacity>
          </View>
          <ScrollView>
            {danhSachChuyenDi.map((chuyenDi) => (
              <TouchableOpacity
                key={chuyenDi.id}
                style={[
                  styles.tripItem,
                  chuyenDiDaChon?.id === chuyenDi.id && styles.selectedTripItem
                ]}
                onPress={() => {
                  setChuyenDiDaChon(chuyenDi);
                  setHienThiModalChuyenDi(false);
                }}
              >
                <View style={styles.tripInfo}>
                  <Text style={styles.tripTitle}>{chuyenDi.title}</Text>
                  <Text style={styles.tripDestination}>{chuyenDi.destination}</Text>
                </View>
                {chuyenDiDaChon?.id === chuyenDi.id && (
                  <Ionicons name="checkmark" size={20} color={COLORS.primary} />
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  if (dangTaiBanDau) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Đang tải dữ liệu...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.form}>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Tiêu đề chi tiêu *</Text>
          <TextInput
            style={styles.input}
            placeholder="Ví dụ: Ăn trưa tại nhà hàng ABC"
            value={tieuDe}
            onChangeText={setTieuDe}
            maxLength={100}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Số tiền (VNĐ) *</Text>
          <TextInput
            style={styles.input}
            placeholder="150000"
            value={soTien}
            onChangeText={setSoTien}
            keyboardType="numeric"
          />
          {soTien && !isNaN(Number(soTien)) && Number(soTien) > 0 && (
            <Text style={styles.amountPreview}>
              {formatCurrency(Number(soTien))}
            </Text>
          )}
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Danh mục *</Text>
          <TouchableOpacity
            style={styles.selectButton}
            onPress={() => setHienThiModalDanhMuc(true)}
          >
            {danhMucDaChon ? (
              <View style={styles.selectedItem}>
                <View style={[styles.categoryIconSmall, { backgroundColor: danhMucDaChon.color }]}>
                  <Ionicons name={danhMucDaChon.icon as any} size={16} color="#fff" />
                </View>
                <Text style={styles.selectedText}>{danhMucDaChon.name}</Text>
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
            onPress={() => setHienThiModalChuyenDi(true)}
          >
            {chuyenDiDaChon ? (
              <View style={styles.selectedItem}>
                <Text style={styles.selectedText}>{chuyenDiDaChon.title}</Text>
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
            onPress={() => setHienThiChonNgay(true)}
          >
            <Ionicons name="calendar" size={20} color={COLORS.primary} />
            <Text style={styles.dateText}>{formatDate(ngayThang)}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Địa điểm</Text>
          <TextInput
            style={styles.input}
            placeholder="Ví dụ: Nhà hàng ABC, 123 Đường XYZ"
            value={viTri}
            onChangeText={setViTri}
            maxLength={200}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Ghi chú</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Mô tả chi tiết về khoản chi tiêu này..."
            value={moTa}
            onChangeText={setMoTa}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
            maxLength={500}
          />
        </View>

        {hienThiChonNgay && (
          <DateTimePicker
            value={ngayThang}
            mode="date"
            display="default"
            onChange={thayDoiNgay}
            maximumDate={new Date()}
          />
        )}

        <TouchableOpacity
          style={[styles.saveButton, dangTai && styles.disabledButton]}
          onPress={xuLyLuu}
          disabled={dangTai}
        >
          <Text style={styles.saveButtonText}>
            {dangTai ? 'Đang cập nhật...' : 'Cập nhật chi tiêu'}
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
  loadingContainer: {
    alignItems: 'center',
    backgroundColor: COLORS.background,
    flex: 1,
    justifyContent: 'center',
  },
  loadingText: {
    color: COLORS.textSecondary,
    fontSize: 16,
    marginTop: 16,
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

export default SuaChiTieuScreen;