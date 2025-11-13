import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { useFocusEffect } from '@react-navigation/native';

import { Expense, ExpenseStackParamList, Trip, ExpenseCategory } from '../../types';
import { loadExpenses, deleteExpense, loadTrips, loadExpenseCategories } from '../../services/storageService';
import { formatCurrency, formatDate } from '../../utils/tripUtils';
import { COLORS } from '../../utils/constants';
import LoadingScreen from '../../components/LoadingScreen';
import EmptyState from '../../components/EmptyState';

type Props = {
  navigation: StackNavigationProp<ExpenseStackParamList, 'DanhSachChiTieu'>;
  route: RouteProp<ExpenseStackParamList, 'DanhSachChiTieu'>;
};

const ExpenseListScreen: React.FC<Props> = ({ navigation, route }) => {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [categories, setCategories] = useState<ExpenseCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedTripId, setSelectedTripId] = useState<string | null>(route.params?.tripId || null);
  const [totalExpenses, setTotalExpenses] = useState(0);

  const loadData = async () => {
    try {
      const [expensesData, tripsData, categoriesData] = await Promise.all([
        loadExpenses(selectedTripId || undefined),
        loadTrips(),
        loadExpenseCategories(),
      ]);
      
      setExpenses(expensesData);
      setTrips(tripsData);
      setCategories(categoriesData.expense);
      
      const total = expensesData.reduce((sum, expense) => sum + expense.amount, 0);
      setTotalExpenses(total);
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể tải danh sách chi tiêu');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      loadData();
    }, [selectedTripId])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const handleDeleteExpense = (expenseId: string) => {
    Alert.alert(
      'Xóa chi tiêu',
      'Bạn có chắc chắn muốn xóa khoản chi tiêu này?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteExpense(expenseId);
              loadData();
            } catch (error) {
              Alert.alert('Lỗi', 'Không thể xóa chi tiêu');
            }
          },
        },
      ]
    );
  };

  const getCategoryIcon = (categoryId: string) => {
    const category = categories.find(c => c.id === categoryId);
    return category?.icon || 'help-circle-outline';
  };

  const getCategoryColor = (categoryId: string) => {
    const category = categories.find(c => c.id === categoryId);
    return category?.color || COLORS.other;
  };

  const getTripName = (tripId: string) => {
    const trip = trips.find(t => t.id === tripId);
    return trip?.title || 'Không rõ';
  };

  const renderExpenseItem = ({ item }: { item: Expense }) => (
    <TouchableOpacity
      style={styles.expenseCard}
      onPress={() => navigation.navigate('ChiTietChiTieu', { expenseId: item.id })}
    >
      <View style={styles.expenseHeader}>
        <View style={styles.categoryIcon}>
          <Ionicons 
            name={getCategoryIcon(item.category.id) as any} 
            size={24} 
            color={getCategoryColor(item.category.id)} 
          />
        </View>
        <View style={styles.expenseInfo}>
          <Text style={styles.expenseTitle}>{item.title}</Text>
          <Text style={styles.expenseCategory}>{item.category.name}</Text>
          {!selectedTripId && (
            <Text style={styles.tripName}>{getTripName(item.tripId)}</Text>
          )}
        </View>
        <View style={styles.expenseRight}>
          <Text style={styles.expenseAmount}>{formatCurrency(item.amount)}</Text>
          <Text style={styles.expenseDate}>{formatDate(item.date)}</Text>
        </View>
      </View>
      
      {item.description && (
        <Text style={styles.expenseDescription}>{item.description}</Text>
      )}
      
      <View style={styles.expenseActions}>
        <TouchableOpacity
          onPress={() => navigation.navigate('SuaChiTieu', { expenseId: item.id })}
          style={styles.actionButton}
        >
          <Ionicons name="pencil" size={16} color={COLORS.primary} />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => handleDeleteExpense(item.id)}
          style={styles.actionButton}
        >
          <Ionicons name="trash" size={16} color={COLORS.error} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.summaryCard}>
        <Text style={styles.summaryLabel}>
          {selectedTripId ? 'Tổng chi tiêu chuyến đi' : 'Tổng chi tiêu'}
        </Text>
        <Text style={styles.summaryAmount}>{formatCurrency(totalExpenses)}</Text>
        <Text style={styles.summaryCount}>{expenses.length} khoản chi tiêu</Text>
      </View>
      
      {selectedTripId && (
        <TouchableOpacity
          style={styles.viewAllButton}
          onPress={() => {
            setSelectedTripId(null);
            navigation.setParams({ tripId: undefined } as any);
          }}
        >
          <Text style={styles.viewAllText}>Xem tất cả chi tiêu</Text>
          <Ionicons name="chevron-forward" size={16} color={COLORS.primary} />
        </TouchableOpacity>
      )}
    </View>
  );

  if (loading) {
    return <LoadingScreen message="Đang tải danh sách chi tiêu..." />;
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={expenses}
        renderItem={renderExpenseItem}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
        contentContainerStyle={expenses.length === 0 ? styles.emptyContainer : undefined}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={() => (
          <EmptyState
            icon="wallet-outline"
            title="Chưa có chi tiêu nào"
            subtitle={selectedTripId 
              ? "Chuyến đi này chưa có khoản chi tiêu nào. Hãy thêm chi tiêu đầu tiên!"
              : "Bạn chưa ghi lại chi tiêu nào. Hãy bắt đầu theo dõi chi phí của mình!"
            }
            actionText="Thêm chi tiêu"
            onAction={() => navigation.navigate('TaoChiTieu', { tripId: selectedTripId || undefined })}
          />
        )}
        showsVerticalScrollIndicator={false}
      />
      
      {/* Floating Action Buttons */}
      <View style={styles.fabContainer}>
        <TouchableOpacity
          style={styles.walletButton}
          onPress={() => navigation.navigate('Vi')}
        >
          <Ionicons name="wallet" size={20} color="#fff" />
          <Text style={styles.walletButtonText}>Ví</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.fab}
          onPress={() => navigation.navigate('TaoChiTieu', { tripId: selectedTripId || undefined })}
        >
          <Ionicons name="add" size={24} color="#fff" />
        </TouchableOpacity>
        
        {expenses.length > 0 && (
          <TouchableOpacity
            style={styles.reportButton}
            onPress={() => navigation.navigate('BaoCaoChiTieu', { tripId: selectedTripId || undefined })}
          >
            <Ionicons name="bar-chart" size={20} color="#fff" />
            <Text style={styles.reportButtonText}>Báo cáo</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  actionButton: {
    marginLeft: 8,
    padding: 8,
  },
  categoryIcon: {
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: 24,
    height: 48,
    justifyContent: 'center',
    marginRight: 12,
    width: 48,
  },
  container: {
    backgroundColor: COLORS.background,
    flex: 1,
  },
  emptyContainer: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  expenseActions: {
    borderTopColor: COLORS.border,
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 8,
    paddingTop: 8,
  },
  expenseAmount: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: 'bold',
  },
  expenseCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    elevation: 2,
    marginBottom: 12,
    marginHorizontal: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  expenseCategory: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  expenseDate: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  expenseDescription: {
    color: COLORS.textSecondary,
    fontSize: 14,
    lineHeight: 18,
    marginTop: 8,
  },
  expenseHeader: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  expenseInfo: {
    flex: 1,
  },
  expenseRight: {
    alignItems: 'flex-end',
  },
  expenseTitle: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  fab: {
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: 28,
    elevation: 8,
    height: 56,
    justifyContent: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    width: 56,
  },
  fabContainer: {
    alignItems: 'flex-end',
    bottom: 24,
    position: 'absolute',
    right: 24,
  },
  header: {
    padding: 16,
  },
  reportButton: {
    alignItems: 'center',
    backgroundColor: COLORS.secondary,
    borderRadius: 24,
    elevation: 4,
    flexDirection: 'row',
    marginBottom: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  reportButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  summaryAmount: {
    color: COLORS.primary,
    fontSize: 24,
    fontWeight: 'bold',
  },
  summaryCard: {
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    elevation: 2,
    marginBottom: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  summaryCount: {
    color: COLORS.textTertiary,
    fontSize: 12,
    marginTop: 4,
  },
  summaryLabel: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginBottom: 8,
  },
  tripName: {
    color: COLORS.textTertiary,
    fontSize: 11,
    fontStyle: 'italic',
  },
  viewAllButton: {
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  viewAllText: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '600',
    marginRight: 4,
  },
  walletButton: {
    alignItems: 'center',
    backgroundColor: COLORS.success,
    borderRadius: 24,
    elevation: 4,
    flexDirection: 'row',
    marginBottom: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  walletButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default ExpenseListScreen;