import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';
import { useFocusEffect } from '@react-navigation/native';

import { WalletTransaction, ExpenseStackParamList } from '../../types';
import { loadWalletTransactions } from '../../services/walletService';
import { formatCurrency, formatDate } from '../../utils/tripUtils';
import { COLORS } from '../../utils/constants';

type Props = {
  navigation: StackNavigationProp<ExpenseStackParamList, 'LichSuVi'>;
};

const WalletHistoryScreen: React.FC<Props> = ({ navigation }) => {
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [filteredTransactions, setFilteredTransactions] = useState<WalletTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<string>('all');

  const filters = [
    { key: 'all', label: 'Tất cả', icon: 'list' },
    { key: 'deposit', label: 'Nạp tiền', icon: 'add-circle' },
    { key: 'expense', label: 'Chi tiêu', icon: 'card' },
    { key: 'withdraw', label: 'Rút tiền', icon: 'remove-circle' },
    { key: 'refund', label: 'Hoàn tiền', icon: 'return-up-back' },
  ];

  const loadTransactions = async () => {
    try {
      const transactionsData = await loadWalletTransactions();
      setTransactions(transactionsData);
      applyFilter(transactionsData, selectedFilter);
    } catch (error) {
      console.error('Error loading transactions:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const applyFilter = (transactionsData: WalletTransaction[], filter: string) => {
    if (filter === 'all') {
      setFilteredTransactions(transactionsData);
    } else {
      setFilteredTransactions(
        transactionsData.filter(transaction => transaction.type === filter)
      );
    }
  };

  const handleFilterChange = (filter: string) => {
    setSelectedFilter(filter);
    applyFilter(transactions, filter);
  };

  useFocusEffect(
    React.useCallback(() => {
      loadTransactions();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadTransactions();
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'deposit': return 'add-circle';
      case 'withdraw': return 'remove-circle';
      case 'expense': return 'card';
      case 'refund': return 'return-up-back';
      default: return 'swap-horizontal';
    }
  };

  const getTransactionColor = (type: string) => {
    switch (type) {
      case 'deposit': return COLORS.success;
      case 'withdraw': return COLORS.error;
      case 'expense': return COLORS.warning;
      case 'refund': return COLORS.primary;
      default: return COLORS.textSecondary;
    }
  };

  const getTransactionSign = (type: string) => {
    return ['deposit', 'refund'].includes(type) ? '+' : '-';
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'Đang xử lý';
      case 'completed': return 'Hoàn thành';
      case 'failed': return 'Thất bại';
      case 'cancelled': return 'Đã hủy';
      default: return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return COLORS.warning;
      case 'completed': return COLORS.success;
      case 'failed': return COLORS.error;
      case 'cancelled': return COLORS.textTertiary;
      default: return COLORS.textSecondary;
    }
  };

  const renderTransaction = ({ item }: { item: WalletTransaction }) => (
    <View style={styles.transactionItem}>
      <View style={styles.transactionLeft}>
        <View style={[
          styles.transactionIcon, 
          { backgroundColor: getTransactionColor(item.type) }
        ]}>
          <Ionicons 
            name={getTransactionIcon(item.type) as any} 
            size={20} 
            color="#fff" 
          />
        </View>
        <View style={styles.transactionInfo}>
          <Text style={styles.transactionDescription}>{item.description}</Text>
          <View style={styles.transactionMeta}>
            <Text style={styles.transactionDate}>
              {formatDate(item.date)} • {item.date.toLocaleTimeString('vi-VN', {
                hour: '2-digit',
                minute: '2-digit'
              })}
            </Text>
          </View>
          <View style={[
            styles.statusBadge, 
            { backgroundColor: getStatusColor(item.status) }
          ]}>
            <Text style={styles.statusText}>
              {getStatusText(item.status)}
            </Text>
          </View>
          {item.bankInfo && (
            <Text style={styles.bankInfo}>
              {item.bankInfo.bankName} • {item.bankInfo.accountNumber}
            </Text>
          )}
        </View>
      </View>
      <View style={styles.transactionRight}>
        <Text style={[
          styles.transactionAmount,
          { color: getTransactionColor(item.type) }
        ]}>
          {getTransactionSign(item.type)}{formatCurrency(item.amount)}
        </Text>
        {item.status === 'pending' && (
          <ActivityIndicator size="small" color={COLORS.warning} style={styles.loadingIndicator} />
        )}
      </View>
    </View>
  );

  const renderFilterButton = (filter: typeof filters[0]) => (
    <TouchableOpacity
      key={filter.key}
      style={[
        styles.filterButton,
        selectedFilter === filter.key && styles.activeFilterButton
      ]}
      onPress={() => handleFilterChange(filter.key)}
    >
      <Ionicons 
        name={filter.icon as any} 
        size={16} 
        color={selectedFilter === filter.key ? '#fff' : COLORS.textSecondary} 
      />
      <Text style={[
        styles.filterButtonText,
        selectedFilter === filter.key && styles.activeFilterButtonText
      ]}>
        {filter.label}
      </Text>
    </TouchableOpacity>
  );

  const getSummaryStats = () => {
    const completedTransactions = filteredTransactions.filter(t => t.status === 'completed');
    const totalIn = completedTransactions
      .filter(t => ['deposit', 'refund'].includes(t.type))
      .reduce((sum, t) => sum + t.amount, 0);
    const totalOut = completedTransactions
      .filter(t => ['expense', 'withdraw'].includes(t.type))
      .reduce((sum, t) => sum + t.amount, 0);
    
    return { totalIn, totalOut, count: completedTransactions.length };
  };

  const stats = getSummaryStats();

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Đang tải lịch sử...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Filter Buttons */}
      <View style={styles.filtersContainer}>
        <FlatList
          data={filters}
          renderItem={({ item }) => renderFilterButton(item)}
          keyExtractor={(item) => item.key}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersContent}
        />
      </View>

      {/* Summary Stats */}
      <View style={styles.summaryContainer}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Tổng thu</Text>
          <Text style={[styles.summaryValue, { color: COLORS.success }]}>
            +{formatCurrency(stats.totalIn)}
          </Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Tổng chi</Text>
          <Text style={[styles.summaryValue, { color: COLORS.error }]}>
            -{formatCurrency(stats.totalOut)}
          </Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Giao dịch</Text>
          <Text style={styles.summaryValue}>
            {stats.count}
          </Text>
        </View>
      </View>

      {/* Transactions List */}
      <FlatList
        data={filteredTransactions}
        renderItem={renderTransaction}
        keyExtractor={(item) => item.id}
        style={styles.transactionsList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <Ionicons name="receipt-outline" size={64} color={COLORS.textTertiary} />
            <Text style={styles.emptyText}>Không có giao dịch nào</Text>
            <Text style={styles.emptySubtext}>
              {selectedFilter === 'all' 
                ? 'Lịch sử giao dịch sẽ hiển thị ở đây'
                : `Không có giao dịch ${filters.find(f => f.key === selectedFilter)?.label.toLowerCase()}`
              }
            </Text>
          </View>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  activeFilterButton: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  activeFilterButtonText: {
    color: '#fff',
  },
  bankInfo: {
    color: COLORS.textTertiary,
    fontSize: 11,
  },
  container: {
    backgroundColor: COLORS.background,
    flex: 1,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingVertical: 64,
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
  filterButton: {
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderRadius: 20,
    borderWidth: 1,
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  filterButtonText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 6,
  },
  filtersContainer: {
    backgroundColor: COLORS.surface,
    borderBottomColor: COLORS.border,
    borderBottomWidth: 1,
  },
  filtersContent: {
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  loadingContainer: {
    alignItems: 'center',
    backgroundColor: COLORS.background,
    flex: 1,
    justifyContent: 'center',
  },
  loadingIndicator: {
    marginTop: 4,
  },
  loadingText: {
    color: COLORS.textSecondary,
    fontSize: 16,
    marginTop: 16,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    borderRadius: 10,
    marginBottom: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  statusText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '500',
  },
  summaryContainer: {
    backgroundColor: COLORS.surface,
    borderBottomColor: COLORS.border,
    borderBottomWidth: 1,
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  summaryItem: {
    alignItems: 'center',
    flex: 1,
  },
  summaryLabel: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginBottom: 4,
  },
  summaryValue: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '600',
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: '600',
  },
  transactionDate: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  transactionDescription: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
  },
  transactionIcon: {
    alignItems: 'center',
    borderRadius: 20,
    height: 40,
    justifyContent: 'center',
    marginRight: 12,
    width: 40,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionItem: {
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderBottomColor: COLORS.border,
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  transactionLeft: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
  },
  transactionMeta: {
    marginBottom: 4,
  },
  transactionRight: {
    alignItems: 'flex-end',
  },
  transactionsList: {
    flex: 1,
  },
});

export default WalletHistoryScreen;