import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  FlatList,
  Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import ExpenseTrackingService, { 
  Expense, 
  ExpenseCategory, 
  PaymentMethod,
  ExpenseReport 
} from '../services/ExpenseTrackingService';
import CurrencyExchangeService from '../services/CurrencyExchangeService';
import ToastService from '../services/ToastService';
import { Trip } from '../types';

interface ExpenseScreenProps {
  trip: Trip;
  onClose: () => void;
}

export default function ExpenseScreen({ trip, onClose }: ExpenseScreenProps) {
  const { theme } = useTheme();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<ExpenseCategory | 'all'>('all');
  const [report, setReport] = useState<ExpenseReport | null>(null);

  const [newExpense, setNewExpense] = useState({
    category: 'food' as ExpenseCategory,
    amount: '',
    description: '',
    paymentMethod: 'cash' as PaymentMethod,
    location: '',
  });

  const styles = themedStyles(theme);

  useEffect(() => {
    loadExpenses();
  }, []);

  const loadExpenses = () => {
    const tripExpenses = ExpenseTrackingService.getExpensesByTrip(trip.id);
    setExpenses(tripExpenses);
  };

  const addExpense = () => {
    if (!newExpense.amount || !newExpense.description) {
      ToastService.error('Vui lòng điền đầy đủ thông tin');
      return;
    }

    const expense = ExpenseTrackingService.addExpense({
      tripId: trip.id,
      category: newExpense.category,
      amount: parseFloat(newExpense.amount),
      currency: 'VND',
      description: newExpense.description,
      date: new Date(),
      location: newExpense.location,
      paymentMethod: newExpense.paymentMethod,
      tags: [],
    });

    setExpenses(prev => [expense, ...prev]);
    setNewExpense({
      category: 'food',
      amount: '',
      description: '',
      paymentMethod: 'cash',
      location: '',
    });
    setShowAddModal(false);
    ToastService.success('Đã thêm chi tiêu mới');
  };

  const deleteExpense = (expenseId: string) => {
    Alert.alert(
      'Xác nhận xóa',
      'Bạn có chắc chắn muốn xóa chi tiêu này?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: () => {
            ExpenseTrackingService.deleteExpense(expenseId);
            setExpenses(prev => prev.filter(e => e.id !== expenseId));
            ToastService.success('Đã xóa chi tiêu');
          }
        }
      ]
    );
  };

  const generateReport = () => {
    const expenseReport = ExpenseTrackingService.generateExpenseReport(
      trip.id,
      trip.budget || 0,
      'VND',
      new Date(trip.startDate),
      new Date(trip.endDate)
    );
    setReport(expenseReport);
    setShowReportModal(true);
  };

  const exportExpenses = () => {
    const csvData = ExpenseTrackingService.exportExpensesToCSV(trip.id);
    // In a real app, this would trigger file download or sharing
    ToastService.success('Dữ liệu đã được xuất thành công');
    console.log('CSV Data:', csvData);
  };

  const getFilteredExpenses = () => {
    if (selectedCategory === 'all') {
      return expenses;
    }
    return expenses.filter(e => e.category === selectedCategory);
  };

  const getTotalAmount = () => {
    return getFilteredExpenses().reduce((sum, expense) => sum + expense.amount, 0);
  };

  const getCategoryIcon = (category: ExpenseCategory): string => {
    const icons: { [key in ExpenseCategory]: string } = {
      accommodation: 'bed-outline',
      food: 'restaurant-outline',
      transportation: 'car-outline',
      activities: 'camera-outline',
      shopping: 'bag-outline',
      health: 'medical-outline',
      communication: 'call-outline',
      emergency: 'warning-outline',
      other: 'ellipsis-horizontal-outline',
    };
    return icons[category];
  };

  const categories: { key: ExpenseCategory | 'all'; name: string }[] = [
    { key: 'all', name: 'Tất cả' },
    { key: 'food', name: 'Ăn uống' },
    { key: 'accommodation', name: 'Lưu trú' },
    { key: 'transportation', name: 'Di chuyển' },
    { key: 'activities', name: 'Hoạt động' },
    { key: 'shopping', name: 'Mua sắm' },
    { key: 'other', name: 'Khác' },
  ];

  const renderExpenseItem = ({ item }: { item: Expense }) => (
    <View style={styles.expenseItem}>
      <View style={styles.expenseHeader}>
        <View style={styles.expenseIcon}>
          <Ionicons 
            name={getCategoryIcon(item.category) as any} 
            size={20} 
            color={theme.primary} 
          />
        </View>
        <View style={styles.expenseInfo}>
          <Text style={styles.expenseDescription}>{item.description}</Text>
          <Text style={styles.expenseCategory}>
            {ExpenseTrackingService.getCategoryName(item.category)}
          </Text>
          {item.location && (
            <Text style={styles.expenseLocation}>{item.location}</Text>
          )}
        </View>
        <View style={styles.expenseAmount}>
          <Text style={styles.amountText}>
            {CurrencyExchangeService.formatCurrency(item.amount, item.currency)}
          </Text>
          <Text style={styles.expenseDate}>
            {item.date.toLocaleDateString('vi-VN')}
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => deleteExpense(item.id)}
          style={styles.deleteButton}
        >
          <Ionicons name="trash-outline" size={16} color={theme.error} />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={theme.text} />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>Chi tiêu</Text>
          <Text style={styles.headerSubtitle}>{trip.destination}</Text>
        </View>
        <TouchableOpacity onPress={() => setShowAddModal(true)} style={styles.addButton}>
          <Ionicons name="add" size={24} color={theme.surface} />
        </TouchableOpacity>
      </View>

      {/* Summary */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Đã chi tiêu</Text>
          <Text style={styles.summaryAmount}>
            {CurrencyExchangeService.formatCurrency(getTotalAmount(), 'VND')}
          </Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Budget</Text>
          <Text style={styles.summaryAmount}>
            {CurrencyExchangeService.formatCurrency(trip.budget || 0, 'VND')}
          </Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Còn lại</Text>
          <Text style={[
            styles.summaryAmount,
            { color: (trip.budget || 0) - getTotalAmount() < 0 ? theme.error : theme.success }
          ]}>
            {CurrencyExchangeService.formatCurrency((trip.budget || 0) - getTotalAmount(), 'VND')}
          </Text>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity style={styles.actionButton} onPress={generateReport}>
          <Ionicons name="analytics-outline" size={20} color={theme.primary} />
          <Text style={styles.actionButtonText}>Báo cáo</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton} onPress={exportExpenses}>
          <Ionicons name="download-outline" size={20} color={theme.primary} />
          <Text style={styles.actionButtonText}>Xuất dữ liệu</Text>
        </TouchableOpacity>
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
            <Text style={[
              styles.categoryButtonText,
              selectedCategory === category.key && styles.categoryButtonTextActive
            ]}>
              {category.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Expenses List */}
      <FlatList
        data={getFilteredExpenses()}
        renderItem={renderExpenseItem}
        keyExtractor={(item) => item.id}
        style={styles.expensesList}
        contentContainerStyle={styles.expensesContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="receipt-outline" size={48} color={theme.textSecondary} />
            <Text style={styles.emptyText}>Chưa có chi tiêu nào</Text>
            <TouchableOpacity 
              style={styles.emptyButton}
              onPress={() => setShowAddModal(true)}
            >
              <Text style={styles.emptyButtonText}>Thêm chi tiêu đầu tiên</Text>
            </TouchableOpacity>
          </View>
        }
      />

      {/* Add Expense Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Thêm chi tiêu</Text>
            <TouchableOpacity onPress={() => setShowAddModal(false)}>
              <Ionicons name="close" size={24} color={theme.text} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            {/* Category Selection */}
            <Text style={styles.inputLabel}>Danh mục</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.categorySelection}>
                {categories.filter(c => c.key !== 'all').map((category) => (
                  <TouchableOpacity
                    key={category.key}
                    style={[
                      styles.categoryOption,
                      newExpense.category === category.key && styles.categoryOptionActive
                    ]}
                    onPress={() => setNewExpense(prev => ({ 
                      ...prev, 
                      category: category.key as ExpenseCategory 
                    }))}
                  >
                    <Ionicons 
                      name={getCategoryIcon(category.key as ExpenseCategory) as any} 
                      size={20} 
                      color={newExpense.category === category.key ? theme.surface : theme.primary} 
                    />
                    <Text style={[
                      styles.categoryOptionText,
                      newExpense.category === category.key && styles.categoryOptionTextActive
                    ]}>
                      {category.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            {/* Amount */}
            <Text style={styles.inputLabel}>Số tiền (VND)</Text>
            <TextInput
              style={styles.input}
              value={newExpense.amount}
              onChangeText={(text) => setNewExpense(prev => ({ ...prev, amount: text }))}
              keyboardType="numeric"
              placeholder="0"
              placeholderTextColor={theme.textSecondary}
            />

            {/* Description */}
            <Text style={styles.inputLabel}>Mô tả</Text>
            <TextInput
              style={styles.input}
              value={newExpense.description}
              onChangeText={(text) => setNewExpense(prev => ({ ...prev, description: text }))}
              placeholder="Nhập mô tả chi tiêu..."
              placeholderTextColor={theme.textSecondary}
            />

            {/* Location */}
            <Text style={styles.inputLabel}>Địa điểm (tùy chọn)</Text>
            <TextInput
              style={styles.input}
              value={newExpense.location}
              onChangeText={(text) => setNewExpense(prev => ({ ...prev, location: text }))}
              placeholder="Nhập địa điểm..."
              placeholderTextColor={theme.textSecondary}
            />

            {/* Payment Method */}
            <Text style={styles.inputLabel}>Phương thức thanh toán</Text>
            <View style={styles.paymentMethods}>
              {(['cash', 'credit_card', 'mobile_payment'] as PaymentMethod[]).map((method) => (
                <TouchableOpacity
                  key={method}
                  style={[
                    styles.paymentOption,
                    newExpense.paymentMethod === method && styles.paymentOptionActive
                  ]}
                  onPress={() => setNewExpense(prev => ({ ...prev, paymentMethod: method }))}
                >
                  <Text style={[
                    styles.paymentOptionText,
                    newExpense.paymentMethod === method && styles.paymentOptionTextActive
                  ]}>
                    {ExpenseTrackingService.getPaymentMethodName(method)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity style={styles.addExpenseButton} onPress={addExpense}>
              <Text style={styles.addExpenseButtonText}>Thêm chi tiêu</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>

      {/* Report Modal */}
      {report && (
        <Modal
          visible={showReportModal}
          animationType="slide"
          presentationStyle="pageSheet"
        >
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Báo cáo chi tiêu</Text>
              <TouchableOpacity onPress={() => setShowReportModal(false)}>
                <Ionicons name="close" size={24} color={theme.text} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalContent}>
              {/* Budget Overview */}
              <View style={styles.reportSection}>
                <Text style={styles.reportSectionTitle}>Tổng quan</Text>
                <View style={styles.reportItem}>
                  <Text style={styles.reportLabel}>Tổng chi tiêu:</Text>
                  <Text style={styles.reportValue}>
                    {CurrencyExchangeService.formatCurrency(report.totalExpenses, report.currency)}
                  </Text>
                </View>
                <View style={styles.reportItem}>
                  <Text style={styles.reportLabel}>Budget:</Text>
                  <Text style={styles.reportValue}>
                    {CurrencyExchangeService.formatCurrency(report.budgetComparison.budgetedAmount, report.currency)}
                  </Text>
                </View>
                <View style={styles.reportItem}>
                  <Text style={styles.reportLabel}>Tình trạng:</Text>
                  <Text style={[
                    styles.reportValue,
                    { color: report.budgetComparison.isOverBudget ? theme.error : theme.success }
                  ]}>
                    {report.budgetComparison.isOverBudget ? 'Vượt budget' : 'Trong budget'}
                  </Text>
                </View>
              </View>

              {/* Category Breakdown */}
              <View style={styles.reportSection}>
                <Text style={styles.reportSectionTitle}>Phân tích theo danh mục</Text>
                {report.categoryBreakdown.map((category) => (
                  <View key={category.category} style={styles.categoryReportItem}>
                    <Text style={styles.categoryReportName}>
                      {ExpenseTrackingService.getCategoryName(category.category)}
                    </Text>
                    <Text style={styles.categoryReportAmount}>
                      {CurrencyExchangeService.formatCurrency(category.amount, report.currency)}
                    </Text>
                    <Text style={styles.categoryReportPercentage}>
                      {category.percentage.toFixed(1)}%
                    </Text>
                  </View>
                ))}
              </View>

              {/* Savings Opportunities */}
              {report.savingsOpportunities.length > 0 && (
                <View style={styles.reportSection}>
                  <Text style={styles.reportSectionTitle}>Gợi ý tiết kiệm</Text>
                  {report.savingsOpportunities.map((opportunity, index) => (
                    <View key={index} style={styles.opportunityItem}>
                      <Ionicons name="bulb-outline" size={16} color={theme.warning} />
                      <Text style={styles.opportunityText}>{opportunity}</Text>
                    </View>
                  ))}
                </View>
              )}
            </ScrollView>
          </View>
        </Modal>
      )}
    </View>
  );
}

const themedStyles = (theme: any) => StyleSheet.create({
  actionButton: {
    alignItems: 'center',
    borderColor: theme.border,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    marginRight: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  actionButtonText: {
    color: theme.primary,
    fontSize: 14,
    marginLeft: 6,
  },
  actionButtons: {
    flexDirection: 'row',
    marginBottom: 8,
    paddingHorizontal: 16,
  },
  addButton: {
    alignItems: 'center',
    backgroundColor: theme.primary,
    borderRadius: 20,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  addExpenseButton: {
    alignItems: 'center',
    backgroundColor: theme.primary,
    borderRadius: 12,
    marginTop: 24,
    padding: 16,
  },
  addExpenseButtonText: {
    color: theme.surface,
    fontSize: 16,
    fontWeight: '600',
  },
  amountText: {
    color: theme.text,
    fontSize: 16,
    fontWeight: '600',
  },
  backButton: {
    marginRight: 16,
  },
  categoryButton: {
    backgroundColor: theme.surface,
    borderColor: theme.border,
    borderRadius: 16,
    borderWidth: 1,
    marginRight: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  categoryButtonActive: {
    backgroundColor: theme.primary,
    borderColor: theme.primary,
  },
  categoryButtonText: {
    color: theme.text,
    fontSize: 14,
  },
  categoryButtonTextActive: {
    color: theme.surface,
  },
  categoryFilter: {
    marginBottom: 8,
  },
  categoryFilterContent: {
    paddingHorizontal: 16,
  },
  categoryOption: {
    alignItems: 'center',
    backgroundColor: theme.surface,
    borderColor: theme.border,
    borderRadius: 8,
    borderWidth: 1,
    marginRight: 12,
    minWidth: 80,
    padding: 12,
  },
  categoryOptionActive: {
    backgroundColor: theme.primary,
    borderColor: theme.primary,
  },
  categoryOptionText: {
    color: theme.text,
    fontSize: 12,
    marginTop: 4,
    textAlign: 'center',
  },
  categoryOptionTextActive: {
    color: theme.surface,
  },
  categoryReportAmount: {
    color: theme.text,
    fontSize: 14,
    fontWeight: '600',
    marginRight: 12,
  },
  categoryReportItem: {
    alignItems: 'center',
    borderBottomColor: theme.border,
    borderBottomWidth: 1,
    flexDirection: 'row',
    paddingVertical: 8,
  },
  categoryReportName: {
    color: theme.text,
    flex: 1,
    fontSize: 14,
  },
  categoryReportPercentage: {
    color: theme.textSecondary,
    fontSize: 12,
    minWidth: 40,
    textAlign: 'right',
  },
  categorySelection: {
    flexDirection: 'row',
    paddingBottom: 8,
  },
  container: {
    backgroundColor: theme.background,
    flex: 1,
  },
  deleteButton: {
    padding: 4,
  },
  emptyButton: {
    backgroundColor: theme.primary,
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  emptyButtonText: {
    color: theme.surface,
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    color: theme.textSecondary,
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    marginTop: 16,
  },
  expenseAmount: {
    alignItems: 'flex-end',
    marginRight: 12,
  },
  expenseCategory: {
    color: theme.textSecondary,
    fontSize: 12,
  },
  expenseDate: {
    color: theme.textSecondary,
    fontSize: 12,
  },
  expenseDescription: {
    color: theme.text,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  expenseHeader: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  expenseIcon: {
    alignItems: 'center',
    backgroundColor: theme.background,
    borderRadius: 20,
    height: 40,
    justifyContent: 'center',
    marginRight: 12,
    width: 40,
  },
  expenseInfo: {
    flex: 1,
  },
  expenseItem: {
    backgroundColor: theme.surface,
    borderRadius: 12,
    elevation: 2,
    marginBottom: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  expenseLocation: {
    color: theme.textSecondary,
    fontSize: 12,
    fontStyle: 'italic',
  },
  expensesContent: {
    padding: 16,
  },
  expensesList: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    backgroundColor: theme.surface,
    borderBottomColor: theme.border,
    borderBottomWidth: 1,
    flexDirection: 'row',
    padding: 16,
    paddingTop: 50,
  },
  headerInfo: {
    flex: 1,
  },
  headerSubtitle: {
    color: theme.textSecondary,
    fontSize: 14,
  },
  headerTitle: {
    color: theme.text,
    fontSize: 20,
    fontWeight: '600',
  },
  input: {
    backgroundColor: theme.surface,
    borderColor: theme.border,
    borderRadius: 8,
    borderWidth: 1,
    color: theme.text,
    fontSize: 16,
    padding: 12,
  },
  inputLabel: {
    color: theme.text,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 16,
  },
  modalContainer: {
    backgroundColor: theme.background,
    flex: 1,
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
  modalHeader: {
    alignItems: 'center',
    backgroundColor: theme.surface,
    borderBottomColor: theme.border,
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    paddingTop: 50,
  },
  modalTitle: {
    color: theme.text,
    fontSize: 20,
    fontWeight: '600',
  },
  opportunityItem: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    marginBottom: 8,
  },
  opportunityText: {
    color: theme.text,
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    marginLeft: 8,
  },
  paymentMethods: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  paymentOption: {
    backgroundColor: theme.surface,
    borderColor: theme.border,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 8,
    marginRight: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  paymentOptionActive: {
    backgroundColor: theme.primary,
    borderColor: theme.primary,
  },
  paymentOptionText: {
    color: theme.text,
    fontSize: 14,
  },
  paymentOptionTextActive: {
    color: theme.surface,
  },
  reportItem: {
    alignItems: 'center',
    borderBottomColor: theme.border,
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  reportLabel: {
    color: theme.textSecondary,
    fontSize: 14,
  },
  reportSection: {
    marginBottom: 24,
  },
  reportSectionTitle: {
    color: theme.text,
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  reportValue: {
    color: theme.text,
    fontSize: 14,
    fontWeight: '600',
  },
  summaryAmount: {
    color: theme.text,
    fontSize: 16,
    fontWeight: '600',
  },
  summaryCard: {
    backgroundColor: theme.surface,
    borderRadius: 12,
    elevation: 2,
    flexDirection: 'row',
    margin: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  summaryItem: {
    alignItems: 'center',
    flex: 1,
  },
  summaryLabel: {
    color: theme.textSecondary,
    fontSize: 12,
    marginBottom: 4,
  },
});