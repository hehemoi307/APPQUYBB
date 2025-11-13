import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';

import { Expense, ExpenseStackParamList, Trip } from '../../types';
import { loadExpense, deleteExpense, loadTrip } from '../../services/storageService';
import { formatDate, formatCurrency } from '../../utils/tripUtils';
import { COLORS } from '../../utils/constants';

type Props = {
  navigation: StackNavigationProp<ExpenseStackParamList, 'ChiTietChiTieu'>;
  route: RouteProp<ExpenseStackParamList, 'ChiTietChiTieu'>;
};

const ExpenseDetailScreen: React.FC<Props> = ({ navigation, route }) => {
  const { expenseId } = route.params;
  const [expense, setExpense] = useState<Expense | null>(null);
  const [trip, setTrip] = useState<Trip | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    loadExpenseDetails();
  }, []);

  const loadExpenseDetails = async () => {
    try {
      const expenseData = await loadExpense(expenseId);
      if (expenseData) {
        setExpense(expenseData);
        
        // Load trip information
        const tripData = await loadTrip(expenseData.tripId);
        setTrip(tripData);
      } else {
        Alert.alert('Lỗi', 'Không tìm thấy chi tiêu này', [
          { text: 'OK', onPress: () => navigation.goBack() }
        ]);
      }
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể tải thông tin chi tiêu');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    if (expense) {
      navigation.navigate('SuaChiTieu', { expenseId: expense.id });
    }
  };

  const handleDelete = () => {
    if (!expense) return;

    Alert.alert(
      'Xóa chi tiêu',
      `Bạn có chắc chắn muốn xóa chi tiêu "${expense.title}"?`,
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: confirmDelete,
        },
      ]
    );
  };

  const confirmDelete = async () => {
    if (!expense) return;

    setDeleting(true);
    try {
      await deleteExpense(expense.id);
      Alert.alert('Thành công', 'Đã xóa chi tiêu', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể xóa chi tiêu');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Đang tải...</Text>
      </View>
    );
  }

  if (!expense) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle" size={64} color={COLORS.error} />
        <Text style={styles.errorText}>Không tìm thấy chi tiêu</Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>Quay lại</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.categorySection}>
          <View style={[styles.categoryIcon, { backgroundColor: expense.category.color }]}>
            <Ionicons name={expense.category.icon as any} size={32} color="#fff" />
          </View>
          <View style={styles.headerInfo}>
            <Text style={styles.categoryName}>{expense.category.name}</Text>
            <Text style={styles.expenseTitle}>{expense.title}</Text>
          </View>
        </View>
        
        <View style={styles.amountSection}>
          <Text style={styles.amount}>{formatCurrency(expense.amount)}</Text>
          <Text style={styles.currency}>{expense.currency}</Text>
        </View>
      </View>

      <View style={styles.detailsCard}>
        <View style={styles.detailRow}>
          <View style={styles.detailLabel}>
            <Ionicons name="calendar" size={20} color={COLORS.primary} />
            <Text style={styles.labelText}>Ngày chi tiêu</Text>
          </View>
          <Text style={styles.detailValue}>{formatDate(expense.date)}</Text>
        </View>

        {trip && (
          <View style={styles.detailRow}>
            <View style={styles.detailLabel}>
              <Ionicons name="airplane" size={20} color={COLORS.primary} />
              <Text style={styles.labelText}>Chuyến đi</Text>
            </View>
            <Text style={styles.detailValue}>{trip.title}</Text>
          </View>
        )}

        {expense.location && (
          <View style={styles.detailRow}>
            <View style={styles.detailLabel}>
              <Ionicons name="location" size={20} color={COLORS.primary} />
              <Text style={styles.labelText}>Địa điểm</Text>
            </View>
            <Text style={styles.detailValue}>{expense.location}</Text>
          </View>
        )}

        {expense.description && (
          <View style={styles.detailRow}>
            <View style={styles.detailLabel}>
              <Ionicons name="document-text" size={20} color={COLORS.primary} />
              <Text style={styles.labelText}>Ghi chú</Text>
            </View>
            <Text style={styles.detailValueMultiline}>{expense.description}</Text>
          </View>
        )}

        <View style={styles.detailRow}>
          <View style={styles.detailLabel}>
            <Ionicons name="time" size={20} color={COLORS.primary} />
            <Text style={styles.labelText}>Ngày tạo</Text>
          </View>
          <Text style={styles.detailValue}>{formatDate(expense.createdAt)}</Text>
        </View>
      </View>

      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={handleEdit}
          disabled={deleting}
        >
          <Ionicons name="pencil" size={20} color="#fff" />
          <Text style={styles.editButtonText}>Sửa</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.deleteButton, deleting && styles.disabledButton]}
          onPress={handleDelete}
          disabled={deleting}
        >
          {deleting ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Ionicons name="trash" size={20} color="#fff" />
          )}
          <Text style={styles.deleteButtonText}>
            {deleting ? 'Đang xóa...' : 'Xóa'}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    paddingBottom: 32,
    paddingHorizontal: 16,
  },
  amount: {
    color: COLORS.primary,
    fontSize: 28,
    fontWeight: '800',
  },
  amountSection: {
    alignItems: 'center',
  },
  backButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    marginTop: 24,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  categoryIcon: {
    alignItems: 'center',
    borderRadius: 32,
    height: 64,
    justifyContent: 'center',
    marginRight: 16,
    width: 64,
  },
  categoryName: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginBottom: 4,
  },
  categorySection: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: 16,
  },
  container: {
    backgroundColor: COLORS.background,
    flex: 1,
  },
  currency: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginTop: 4,
  },
  deleteButton: {
    alignItems: 'center',
    backgroundColor: COLORS.error,
    borderRadius: 8,
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  detailLabel: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: 8,
  },
  detailRow: {
    marginBottom: 20,
  },
  detailValue: {
    color: COLORS.textPrimary,
    fontSize: 16,
    marginLeft: 32,
  },
  detailValueMultiline: {
    color: COLORS.textPrimary,
    fontSize: 16,
    lineHeight: 24,
    marginLeft: 32,
  },
  detailsCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    marginBottom: 24,
    marginHorizontal: 16,
    padding: 20,
  },
  disabledButton: {
    backgroundColor: COLORS.textTertiary,
  },
  editButton: {
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  editButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  errorContainer: {
    alignItems: 'center',
    backgroundColor: COLORS.background,
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  errorText: {
    color: COLORS.textPrimary,
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    textAlign: 'center',
  },
  expenseTitle: {
    color: COLORS.textPrimary,
    fontSize: 20,
    fontWeight: '700',
  },
  header: {
    backgroundColor: COLORS.surface,
    marginBottom: 16,
    padding: 20,
  },
  headerInfo: {
    flex: 1,
  },
  labelText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 12,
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
});

export default ExpenseDetailScreen;