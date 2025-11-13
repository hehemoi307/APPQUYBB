import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';
import { useFocusEffect } from '@react-navigation/native';

import { Wallet, WalletTransaction, ExpenseStackParamList } from '../../types';
import { loadWallet, loadWalletTransactions } from '../../services/walletService';
import { formatCurrency, formatDate } from '../../utils/tripUtils';
import { COLORS } from '../../utils/constants';

type Props = {
  navigation: StackNavigationProp<ExpenseStackParamList, 'Vi'>;
};

const WalletScreen: React.FC<Props> = ({ navigation }) => {
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadWalletData = async () => {
    try {
      const [walletData, transactionsData] = await Promise.all([
        loadWallet(),
        loadWalletTransactions(),
      ]);
      setWallet(walletData);
      setTransactions(transactionsData.slice(0, 10)); // Show last 10 transactions
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể tải thông tin ví');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      loadWalletData();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadWalletData();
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

  const renderTransaction = (transaction: WalletTransaction) => (
    <View key={transaction.id} style={styles.transactionItem}>
      <View style={styles.transactionLeft}>
        <View style={[
          styles.transactionIcon, 
          { backgroundColor: getTransactionColor(transaction.type) }
        ]}>
          <Ionicons 
            name={getTransactionIcon(transaction.type) as any} 
            size={20} 
            color="#fff" 
          />
        </View>
        <View style={styles.transactionInfo}>
          <Text style={styles.transactionDescription}>{transaction.description}</Text>
          <View style={styles.transactionMeta}>
            <Text style={styles.transactionDate}>
              {formatDate(transaction.date)}
            </Text>
            <View style={[
              styles.statusBadge, 
              { backgroundColor: getStatusColor(transaction.status) }
            ]}>
              <Text style={styles.statusText}>
                {getStatusText(transaction.status)}
              </Text>
            </View>
          </View>
        </View>
      </View>
      <Text style={[
        styles.transactionAmount,
        { color: getTransactionColor(transaction.type) }
      ]}>
        {getTransactionSign(transaction.type)}{formatCurrency(transaction.amount)}
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Đang tải ví...</Text>
      </View>
    );
  }

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Wallet Balance Card */}
      <View style={styles.balanceCard}>
        <View style={styles.balanceHeader}>
          <Text style={styles.balanceLabel}>Số dư ví</Text>
          <Ionicons name="wallet" size={24} color={COLORS.primary} />
        </View>
        <Text style={styles.balanceAmount}>
          {wallet ? formatCurrency(wallet.balance) : formatCurrency(0)}
        </Text>
        <Text style={styles.balanceCurrency}>VNĐ</Text>
        
        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('NapTien')}
          >
            <Ionicons name="add" size={20} color="#fff" />
            <Text style={styles.actionButtonText}>Nạp tiền</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.actionButton, styles.secondaryButton]}
            onPress={() => navigation.navigate('LichSuVi')}
          >
            <Ionicons name="time" size={20} color={COLORS.primary} />
            <Text style={[styles.actionButtonText, styles.secondaryButtonText]}>
              Lịch sử
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Quick Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Ionicons name="trending-up" size={24} color={COLORS.success} />
          <Text style={styles.statLabel}>Tổng nạp</Text>
          <Text style={styles.statValue}>
            {formatCurrency(
              transactions
                .filter(t => t.type === 'deposit' && t.status === 'completed')
                .reduce((sum, t) => sum + t.amount, 0)
            )}
          </Text>
        </View>
        
        <View style={styles.statItem}>
          <Ionicons name="trending-down" size={24} color={COLORS.warning} />
          <Text style={styles.statLabel}>Tổng chi</Text>
          <Text style={styles.statValue}>
            {formatCurrency(
              transactions
                .filter(t => t.type === 'expense' && t.status === 'completed')
                .reduce((sum, t) => sum + t.amount, 0)
            )}
          </Text>
        </View>
        
        <View style={styles.statItem}>
          <Ionicons name="receipt" size={24} color={COLORS.info} />
          <Text style={styles.statLabel}>Giao dịch</Text>
          <Text style={styles.statValue}>
            {transactions.filter(t => t.status === 'completed').length}
          </Text>
        </View>
      </View>

      {/* Recent Transactions */}
      <View style={styles.transactionsSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Giao dịch gần đây</Text>
          <TouchableOpacity 
            onPress={() => navigation.navigate('LichSuVi')}
          >
            <Text style={styles.seeAllText}>Xem tất cả</Text>
          </TouchableOpacity>
        </View>
        
        {transactions.length > 0 ? (
          transactions.map(renderTransaction)
        ) : (
          <View style={styles.emptyTransactions}>
            <Ionicons name="receipt-outline" size={48} color={COLORS.textTertiary} />
            <Text style={styles.emptyText}>Chưa có giao dịch nào</Text>
            <Text style={styles.emptySubtext}>
              Giao dịch của bạn sẽ hiển thị ở đây
            </Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  actionButton: {
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  balanceAmount: {
    color: COLORS.textPrimary,
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  balanceCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    elevation: 4,
    margin: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  balanceCurrency: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginBottom: 24,
  },
  balanceHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  balanceLabel: {
    color: COLORS.textSecondary,
    fontSize: 16,
  },
  container: {
    backgroundColor: COLORS.background,
    flex: 1,
  },
  emptySubtext: {
    color: COLORS.textTertiary,
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: 16,
    fontWeight: '600',
    marginTop: 16,
  },
  emptyTransactions: {
    alignItems: 'center',
    paddingVertical: 32,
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
  secondaryButton: {
    backgroundColor: 'transparent',
    borderColor: COLORS.primary,
    borderWidth: 1,
  },
  secondaryButtonText: {
    color: COLORS.primary,
  },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  sectionTitle: {
    color: COLORS.textPrimary,
    fontSize: 18,
    fontWeight: '600',
  },
  seeAllText: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '500',
  },
  statItem: {
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    flex: 1,
    padding: 16,
  },
  statLabel: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 8,
    textAlign: 'center',
  },
  statValue: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '600',
    marginTop: 4,
    textAlign: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
    marginHorizontal: 16,
  },
  statusBadge: {
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  statusText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '500',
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
    borderBottomColor: COLORS.border,
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  transactionLeft: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
  },
  transactionMeta: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  transactionsSection: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    marginBottom: 32,
    marginHorizontal: 16,
    padding: 16,
  },
});

export default WalletScreen;