import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';

import { Expense, ExpenseStackParamList, Trip, ExpenseCategory } from '../../types';
import { loadExpenses, loadTrips } from '../../services/storageService';
import { formatCurrency, loadExpenseCategories } from '../../utils/tripUtils';
import { COLORS } from '../../utils/constants';

type Props = {
  navigation: StackNavigationProp<ExpenseStackParamList, 'BaoCaoChiTieu'>;
  route: RouteProp<ExpenseStackParamList, 'BaoCaoChiTieu'>;
};

interface CategorySummary {
  category: ExpenseCategory;
  total: number;
  count: number;
  percentage: number;
}

interface DateSummary {
  month: string;
  total: number;
  count: number;
}

const ExpenseReportScreen: React.FC<Props> = ({ navigation, route }) => {
  const { tripId } = route.params || {};
  
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [trip, setTrip] = useState<Trip | null>(null);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<ExpenseCategory[]>([]);
  const [categoryStats, setCategoryStats] = useState<CategorySummary[]>([]);
  const [monthlyStats, setMonthlyStats] = useState<DateSummary[]>([]);

  useEffect(() => {
    loadReportData();
  }, [tripId]);

  const loadReportData = async () => {
    try {
      const [expensesData, tripsData, categoriesData] = await Promise.all([
        loadExpenses(tripId),
        loadTrips(),
        loadExpenseCategories(),
      ]);

      setExpenses(expensesData);
      setCategories([...categoriesData.expense]);

      if (tripId) {
        const tripData = tripsData.find(t => t.id === tripId);
        setTrip(tripData || null);
      }

      // Calculate statistics
      calculateCategoryStats(expensesData, [...categoriesData.expense]);
      calculateMonthlyStats(expensesData);
      
    } catch (error) {
      console.error('Error loading report data:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateCategoryStats = (expenses: Expense[], categories: ExpenseCategory[]) => {
    const totalAmount = expenses.reduce((sum, expense) => sum + expense.amount, 0);
    
    const categoryTotals: { [key: string]: { total: number; count: number } } = {};
    
    expenses.forEach(expense => {
      const categoryId = expense.category.id;
      if (!categoryTotals[categoryId]) {
        categoryTotals[categoryId] = { total: 0, count: 0 };
      }
      categoryTotals[categoryId].total += expense.amount;
      categoryTotals[categoryId].count += 1;
    });

    const stats: CategorySummary[] = categories.map(category => ({
      category,
      total: categoryTotals[category.id]?.total || 0,
      count: categoryTotals[category.id]?.count || 0,
      percentage: totalAmount > 0 ? ((categoryTotals[category.id]?.total || 0) / totalAmount) * 100 : 0,
    })).filter(stat => stat.total > 0)
      .sort((a, b) => b.total - a.total);

    setCategoryStats(stats);
  };

  const calculateMonthlyStats = (expenses: Expense[]) => {
    const monthlyTotals: { [key: string]: { total: number; count: number } } = {};
    
    expenses.forEach(expense => {
      const monthKey = expense.date.toLocaleDateString('vi-VN', { 
        year: 'numeric', 
        month: 'long' 
      });
      
      if (!monthlyTotals[monthKey]) {
        monthlyTotals[monthKey] = { total: 0, count: 0 };
      }
      monthlyTotals[monthKey].total += expense.amount;
      monthlyTotals[monthKey].count += 1;
    });

    const stats: DateSummary[] = Object.entries(monthlyTotals)
      .map(([month, data]) => ({
        month,
        total: data.total,
        count: data.count,
      }))
      .sort((a, b) => b.total - a.total);

    setMonthlyStats(stats);
  };

  const getTotalAmount = () => {
    return expenses.reduce((sum, expense) => sum + expense.amount, 0);
  };

  const getAverageAmount = () => {
    return expenses.length > 0 ? getTotalAmount() / expenses.length : 0;
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Đang tạo báo cáo...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          {trip ? `Báo cáo chi tiêu - ${trip.title}` : 'Báo cáo tổng quát'}
        </Text>
        {trip && (
          <Text style={styles.headerSubtitle}>{trip.destination}</Text>
        )}
      </View>

      {/* Summary Cards */}
      <View style={styles.summaryGrid}>
        <View style={styles.summaryCard}>
          <Ionicons name="wallet" size={32} color={COLORS.primary} />
          <Text style={styles.summaryValue}>{formatCurrency(getTotalAmount())}</Text>
          <Text style={styles.summaryLabel}>Tổng chi tiêu</Text>
        </View>
        
        <View style={styles.summaryCard}>
          <Ionicons name="list" size={32} color={COLORS.secondary} />
          <Text style={styles.summaryValue}>{expenses.length}</Text>
          <Text style={styles.summaryLabel}>Số giao dịch</Text>
        </View>
        
        <View style={styles.summaryCard}>
          <Ionicons name="trending-up" size={32} color={COLORS.success} />
          <Text style={styles.summaryValue}>{formatCurrency(getAverageAmount())}</Text>
          <Text style={styles.summaryLabel}>Trung bình</Text>
        </View>
      </View>

      {/* Category Analysis */}
      {categoryStats.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Phân tích theo danh mục</Text>
          {categoryStats.map((stat, index) => (
            <View key={stat.category.id} style={styles.categoryItem}>
              <View style={styles.categoryHeader}>
                <View style={styles.categoryInfo}>
                  <View style={[styles.categoryIcon, { backgroundColor: stat.category.color }]}>
                    <Ionicons name={stat.category.icon as any} size={20} color="#fff" />
                  </View>
                  <View style={styles.categoryDetails}>
                    <Text style={styles.categoryName}>{stat.category.name}</Text>
                    <Text style={styles.categoryCount}>{stat.count} giao dịch</Text>
                  </View>
                </View>
                <View style={styles.categoryAmount}>
                  <Text style={styles.categoryTotal}>{formatCurrency(stat.total)}</Text>
                  <Text style={styles.categoryPercentage}>{stat.percentage.toFixed(1)}%</Text>
                </View>
              </View>
              <View style={styles.progressBar}>
                <View 
                  style={[
                    styles.progressFill, 
                    { 
                      width: `${stat.percentage}%`,
                      backgroundColor: stat.category.color 
                    }
                  ]} 
                />
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Monthly Analysis */}
      {monthlyStats.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Phân tích theo tháng</Text>
          {monthlyStats.map((stat, index) => (
            <View key={index} style={styles.monthlyItem}>
              <View style={styles.monthlyHeader}>
                <Text style={styles.monthlyName}>{stat.month}</Text>
                <Text style={styles.monthlyAmount}>{formatCurrency(stat.total)}</Text>
              </View>
              <Text style={styles.monthlyCount}>{stat.count} giao dịch</Text>
            </View>
          ))}
        </View>
      )}

      {expenses.length === 0 && (
        <View style={styles.emptyContainer}>
          <Ionicons name="analytics" size={64} color={COLORS.textTertiary} />
          <Text style={styles.emptyText}>Chưa có dữ liệu chi tiêu</Text>
          <Text style={styles.emptySubtext}>
            {trip ? 'Thêm chi tiêu cho chuyến đi này để xem báo cáo' : 'Tạo chi tiêu để xem phân tích'}
          </Text>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  categoryAmount: {
    alignItems: 'flex-end',
  },
  categoryCount: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  categoryDetails: {
    flex: 1,
  },
  categoryHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  categoryIcon: {
    alignItems: 'center',
    borderRadius: 18,
    height: 36,
    justifyContent: 'center',
    marginRight: 12,
    width: 36,
  },
  categoryInfo: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
  },
  categoryItem: {
    marginBottom: 16,
  },
  categoryName: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '600',
  },
  categoryPercentage: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  categoryTotal: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '600',
  },
  container: {
    backgroundColor: COLORS.background,
    flex: 1,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingVertical: 40,
  },
  emptySubtext: {
    color: COLORS.textTertiary,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 8,
    textAlign: 'center',
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    textAlign: 'center',
  },
  header: {
    backgroundColor: COLORS.surface,
    marginBottom: 16,
    padding: 20,
  },
  headerSubtitle: {
    color: COLORS.textSecondary,
    fontSize: 16,
    marginTop: 4,
  },
  headerTitle: {
    color: COLORS.textPrimary,
    fontSize: 20,
    fontWeight: '700',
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
  monthlyAmount: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  monthlyCount: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  monthlyHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  monthlyItem: {
    borderBottomColor: COLORS.border,
    borderBottomWidth: 1,
    paddingVertical: 12,
  },
  monthlyName: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '600',
  },
  progressBar: {
    backgroundColor: COLORS.border,
    borderRadius: 2,
    height: 4,
    overflow: 'hidden',
  },
  progressFill: {
    borderRadius: 2,
    height: '100%',
  },
  section: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    marginBottom: 16,
    marginHorizontal: 16,
    padding: 20,
  },
  sectionTitle: {
    color: COLORS.textPrimary,
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  summaryCard: {
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    flex: 1,
    padding: 16,
  },
  summaryGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
    paddingHorizontal: 16,
  },
  summaryLabel: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 4,
    textAlign: 'center',
  },
  summaryValue: {
    color: COLORS.textPrimary,
    fontSize: 18,
    fontWeight: '700',
    marginTop: 8,
    textAlign: 'center',
  },
});

export default ExpenseReportScreen;