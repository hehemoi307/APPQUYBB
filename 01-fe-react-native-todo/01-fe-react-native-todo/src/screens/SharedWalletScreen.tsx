import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { groupService } from '../services/groupService';
import { SharedWallet, WalletTransaction, Group } from '../types/Group';
import { ImageService } from '../services/imageService';

interface SharedWalletScreenProps {
  route: {
    params: {
      groupId: string;
    };
  };
}

const SharedWalletScreen: React.FC<SharedWalletScreenProps> = ({ route }) => {
  const { groupId } = route.params;
  const { user } = useAuth();
  const [group, setGroup] = useState<Group | null>(null);
  const [wallet, setWallet] = useState<SharedWallet | null>(null);
  const [addTransactionModalVisible, setAddTransactionModalVisible] = useState(false);
  const [splitBillModalVisible, setSplitBillModalVisible] = useState(false);
  const [transactionForm, setTransactionForm] = useState({
    type: 'expense' as 'expense' | 'payment',
    amount: '',
    description: '',
    category: 'Ăn uống',
    receiptPhoto: ''
  });
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const categories = [
    { id: 'food', label: 'Ăn uống', icon: 'restaurant' },
    { id: 'transport', label: 'Di chuyển', icon: 'car' },
    { id: 'accommodation', label: 'Lưu trú', icon: 'bed' },
    { id: 'entertainment', label: 'Giải trí', icon: 'game-controller' },
    { id: 'shopping', label: 'Mua sắm', icon: 'bag' },
    { id: 'other', label: 'Khác', icon: 'ellipsis-horizontal' },
  ];

  useEffect(() => {
    loadWalletData();
  }, [groupId]);

  const loadWalletData = async () => {
    try {
      setLoading(true);
      const [groupData, walletData] = await Promise.all([
        groupService.getGroupById(groupId),
        groupService.getGroupWallet(groupId)
      ]);
      
      setGroup(groupData);
      setWallet(walletData);
    } catch (error) {
      console.error('Error loading wallet data:', error);
      Alert.alert('Lỗi', 'Không thể tải dữ liệu ví');
    } finally {
      setLoading(false);
    }
  };

  const handleAddTransaction = async () => {
    if (!transactionForm.amount || !transactionForm.description.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập đầy đủ thông tin');
      return;
    }

    if (!user) {
      Alert.alert('Lỗi', 'Bạn cần đăng nhập');
      return;
    }

    try {
      setLoading(true);
      const amount = parseFloat(transactionForm.amount);
      
      if (isNaN(amount) || amount <= 0) {
        Alert.alert('Lỗi', 'Số tiền không hợp lệ');
        return;
      }

      await groupService.addTransaction(groupId, {
        userId: user.id,
        username: user.username,
        type: transactionForm.type,
        amount,
        description: transactionForm.description,
        category: transactionForm.category,
        date: new Date().toISOString(),
        receiptPhoto: transactionForm.receiptPhoto,
        status: group?.settings.requireApprovalForExpenses ? 'pending' : 'approved',
        splitWith: selectedMembers.length > 0 ? selectedMembers : undefined
      });

      setTransactionForm({
        type: 'expense',
        amount: '',
        description: '',
        category: 'Ăn uống',
        receiptPhoto: ''
      });
      setSelectedMembers([]);
      setAddTransactionModalVisible(false);
      loadWalletData();
      
      Alert.alert('Thành công', 'Đã thêm giao dịch!');
    } catch (error: any) {
      Alert.alert('Lỗi', error.message || 'Không thể thêm giao dịch');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectReceipt = () => {
    ImageService.showImagePickerOptions(
      async () => {
        const image = await ImageService.takePhoto();
        if (image) {
          setTransactionForm(prev => ({ ...prev, receiptPhoto: image.uri }));
        }
      },
      async () => {
        const image = await ImageService.pickImage();
        if (image) {
          setTransactionForm(prev => ({ ...prev, receiptPhoto: image.uri }));
        }
      }
    );
  };

  const toggleMemberSelection = (userId: string) => {
    setSelectedMembers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const calculateSplitAmount = () => {
    if (selectedMembers.length === 0 || !transactionForm.amount) return 0;
    const totalAmount = parseFloat(transactionForm.amount);
    return totalAmount / (selectedMembers.length + 1); // +1 for the payer
  };

  const getTransactionIcon = (type: string, category: string) => {
    if (type === 'payment') return 'add-circle';
    
    const categoryMap: { [key: string]: string } = {
      'Ăn uống': 'restaurant',
      'Di chuyển': 'car',
      'Lưu trú': 'bed',
      'Giải trí': 'game-controller',
      'Mua sắm': 'bag',
      'Khác': 'ellipsis-horizontal',
    };
    
    return categoryMap[category] || 'remove-circle';
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  };

  const renderTransactionItem = ({ item }: { item: WalletTransaction }) => (
    <View style={styles.transactionItem}>
      <View style={styles.transactionIcon}>
        <Ionicons 
          name={getTransactionIcon(item.type, item.category) as any}
          size={24} 
          color={item.type === 'payment' ? '#4CAF50' : '#F44336'} 
        />
      </View>
      
      <View style={styles.transactionDetails}>
        <Text style={styles.transactionDescription}>{item.description}</Text>
        <Text style={styles.transactionInfo}>
          {item.username} • {item.category} • {new Date(item.date).toLocaleDateString('vi-VN')}
        </Text>
        {item.splitWith && item.splitWith.length > 0 && (
          <Text style={styles.splitInfo}>
            Chia với {item.splitWith.length} người
          </Text>
        )}
        {item.status === 'pending' && (
          <Text style={styles.pendingStatus}>Chờ duyệt</Text>
        )}
      </View>
      
      <View style={styles.transactionAmount}>
        <Text style={[
          styles.amountText,
          { color: item.type === 'payment' ? '#4CAF50' : '#F44336' }
        ]}>
          {item.type === 'payment' ? '+' : '-'}{formatCurrency(item.amount)}
        </Text>
      </View>

      {item.receiptPhoto && (
        <TouchableOpacity style={styles.receiptButton}>
          <Ionicons name="receipt" size={16} color="#666" />
        </TouchableOpacity>
      )}
    </View>
  );

  const renderMemberSelector = ({ item }: { item: any }) => {
    const isSelected = selectedMembers.includes(item.userId);
    const isCurrentUser = item.userId === user?.id;
    
    if (isCurrentUser) return null;

    return (
      <TouchableOpacity
        style={[styles.memberSelectorItem, isSelected && styles.selectedMember]}
        onPress={() => toggleMemberSelection(item.userId)}
      >
        {item.avatar ? (
          <Image source={{ uri: item.avatar }} style={styles.memberAvatar} />
        ) : (
          <View style={styles.memberAvatarPlaceholder}>
            <Text style={styles.memberInitial}>
              {item.username.charAt(0).toUpperCase()}
            </Text>
          </View>
        )}
        <Text style={styles.memberName}>{item.username}</Text>
        {isSelected && (
          <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
        )}
      </TouchableOpacity>
    );
  };

  if (!group || !wallet) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Đang tải...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Wallet Summary */}
      <View style={styles.walletSummary}>
        <Text style={styles.walletTitle}>Ví chung - {group.name}</Text>
        <Text style={styles.totalBalance}>
          {formatCurrency(wallet.totalBalance)}
        </Text>
        <Text style={styles.balanceSubtext}>
          {wallet.transactions.length} giao dịch
        </Text>
      </View>

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        <TouchableOpacity 
          style={[styles.actionButton, styles.expenseButton]}
          onPress={() => {
            setTransactionForm(prev => ({ ...prev, type: 'expense' }));
            setAddTransactionModalVisible(true);
          }}
        >
          <Ionicons name="remove" size={20} color="#fff" />
          <Text style={styles.actionButtonText}>Thêm chi tiêu</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.actionButton, styles.paymentButton]}
          onPress={() => {
            setTransactionForm(prev => ({ ...prev, type: 'payment' }));
            setAddTransactionModalVisible(true);
          }}
        >
          <Ionicons name="add" size={20} color="#fff" />
          <Text style={styles.actionButtonText}>Nạp tiền</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.actionButton, styles.splitButton]}
          onPress={() => setSplitBillModalVisible(true)}
        >
          <Ionicons name="people" size={20} color="#fff" />
          <Text style={styles.actionButtonText}>Chia bill</Text>
        </TouchableOpacity>
      </View>

      {/* Transactions List */}
      <View style={styles.transactionsSection}>
        <Text style={styles.sectionTitle}>Giao dịch gần đây</Text>
        <FlatList
          data={wallet.transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())}
          keyExtractor={(item) => item.id}
          renderItem={renderTransactionItem}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="wallet-outline" size={60} color="#ccc" />
              <Text style={styles.emptyStateText}>Chưa có giao dịch nào</Text>
            </View>
          }
        />
      </View>

      {/* Add Transaction Modal */}
      <Modal
        visible={addTransactionModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setAddTransactionModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {transactionForm.type === 'expense' ? 'Thêm chi tiêu' : 'Nạp tiền'}
              </Text>
              <TouchableOpacity onPress={() => setAddTransactionModalVisible(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>

            <View style={styles.modalContent}>
              {/* Amount */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Số tiền *</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="0"
                  value={transactionForm.amount}
                  onChangeText={(text) => setTransactionForm(prev => ({ ...prev, amount: text }))}
                  keyboardType="numeric"
                />
              </View>

              {/* Description */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Mô tả *</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Mô tả giao dịch..."
                  value={transactionForm.description}
                  onChangeText={(text) => setTransactionForm(prev => ({ ...prev, description: text }))}
                />
              </View>

              {/* Category (for expenses only) */}
              {transactionForm.type === 'expense' && (
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Danh mục</Text>
                  <View style={styles.categoryGrid}>
                    {categories.map((category) => (
                      <TouchableOpacity
                        key={category.id}
                        style={[
                          styles.categoryItem,
                          transactionForm.category === category.label && styles.selectedCategory
                        ]}
                        onPress={() => setTransactionForm(prev => ({ ...prev, category: category.label }))}
                      >
                        <Ionicons 
                          name={category.icon as any} 
                          size={20} 
                          color={transactionForm.category === category.label ? '#fff' : '#666'} 
                        />
                        <Text style={[
                          styles.categoryText,
                          transactionForm.category === category.label && styles.selectedCategoryText
                        ]}>
                          {category.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}

              {/* Receipt Photo */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Hóa đơn/Biên lai</Text>
                <TouchableOpacity 
                  style={styles.receiptSelector}
                  onPress={handleSelectReceipt}
                >
                  {transactionForm.receiptPhoto ? (
                    <Image source={{ uri: transactionForm.receiptPhoto }} style={styles.receiptPreview} />
                  ) : (
                    <View style={styles.receiptPlaceholder}>
                      <Ionicons name="camera" size={24} color="#666" />
                      <Text style={styles.receiptPlaceholderText}>Chụp hóa đơn</Text>
                    </View>
                  )}
                </TouchableOpacity>
              </View>

              {/* Split with members (for expenses) */}
              {transactionForm.type === 'expense' && (
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Chia với thành viên</Text>
                  <FlatList
                    data={group.members.filter(member => member.isActive)}
                    keyExtractor={(item) => item.userId}
                    renderItem={renderMemberSelector}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={styles.membersList}
                  />
                  {selectedMembers.length > 0 && (
                    <Text style={styles.splitAmountText}>
                      Mỗi người: {formatCurrency(calculateSplitAmount())}
                    </Text>
                  )}
                </View>
              )}

              {/* Actions */}
              <View style={styles.modalActions}>
                <TouchableOpacity 
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => setAddTransactionModalVisible(false)}
                >
                  <Text style={styles.cancelButtonText}>Hủy</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[styles.modalButton, styles.addButton]}
                  onPress={handleAddTransaction}
                  disabled={loading}
                >
                  <Text style={styles.addButtonText}>
                    {loading ? 'Đang thêm...' : 'Thêm'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  actionButton: {
    alignItems: 'center',
    borderRadius: 8,
    flex: 1,
    flexDirection: 'row',
    gap: 6,
    justifyContent: 'center',
    paddingVertical: 12,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
  addButton: {
    backgroundColor: '#2196F3',
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '500',
  },
  amountText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  balanceSubtext: {
    color: '#fff',
    fontSize: 14,
    marginTop: 4,
    opacity: 0.8,
  },
  cancelButton: {
    backgroundColor: '#f0f0f0',
  },
  cancelButtonText: {
    color: '#666',
    fontWeight: '500',
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryItem: {
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 20,
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  categoryText: {
    color: '#666',
    fontSize: 12,
  },
  container: {
    backgroundColor: '#f8f9fa',
    flex: 1,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyStateText: {
    color: '#666',
    fontSize: 16,
    marginTop: 12,
  },
  expenseButton: {
    backgroundColor: '#F44336',
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    color: '#333',
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 6,
  },
  loadingContainer: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  memberAvatar: {
    borderRadius: 15,
    height: 30,
    width: 30,
  },
  memberAvatarPlaceholder: {
    alignItems: 'center',
    backgroundColor: '#ddd',
    borderRadius: 15,
    height: 30,
    justifyContent: 'center',
    width: 30,
  },
  memberInitial: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  memberName: {
    color: '#333',
    fontSize: 10,
    marginTop: 2,
    textAlign: 'center',
  },
  memberSelectorItem: {
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    marginRight: 8,
    minWidth: 60,
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  membersList: {
    maxHeight: 60,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  modalButton: {
    alignItems: 'center',
    borderRadius: 8,
    flex: 1,
    paddingVertical: 12,
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    maxHeight: '80%',
    maxWidth: 400,
    width: '90%',
  },
  modalContent: {
    padding: 20,
  },
  modalHeader: {
    alignItems: 'center',
    borderBottomColor: '#eee',
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
  },
  modalOverlay: {
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    flex: 1,
    justifyContent: 'center',
  },
  modalTitle: {
    color: '#333',
    fontSize: 18,
    fontWeight: '600',
  },
  paymentButton: {
    backgroundColor: '#4CAF50',
  },
  pendingStatus: {
    color: '#FF9800',
    fontSize: 12,
    fontStyle: 'italic',
    marginTop: 2,
  },
  quickActions: {
    flexDirection: 'row',
    gap: 12,
    padding: 20,
  },
  receiptButton: {
    marginLeft: 8,
    padding: 4,
  },
  receiptPlaceholder: {
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderColor: '#ddd',
    borderRadius: 8,
    borderStyle: 'dashed',
    borderWidth: 2,
    height: 80,
    justifyContent: 'center',
    width: 100,
  },
  receiptPlaceholderText: {
    color: '#666',
    fontSize: 12,
    marginTop: 4,
  },
  receiptPreview: {
    borderRadius: 8,
    height: 100,
    width: 100,
  },
  receiptSelector: {
    alignItems: 'center',
  },
  sectionTitle: {
    color: '#333',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 15,
  },
  selectedCategory: {
    backgroundColor: '#2196F3',
  },
  selectedCategoryText: {
    color: '#fff',
  },
  selectedMember: {
    backgroundColor: '#E3F2FD',
  },
  splitAmountText: {
    color: '#2196F3',
    fontSize: 14,
    fontWeight: '500',
    marginTop: 8,
    textAlign: 'center',
  },
  splitButton: {
    backgroundColor: '#FF9800',
  },
  splitInfo: {
    color: '#2196F3',
    fontSize: 12,
    marginTop: 2,
  },
  textInput: {
    borderColor: '#ddd',
    borderRadius: 8,
    borderWidth: 1,
    color: '#333',
    fontSize: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  totalBalance: {
    color: '#fff',
    fontSize: 32,
    fontWeight: 'bold',
    marginTop: 8,
  },
  transactionAmount: {
    alignItems: 'flex-end',
  },
  transactionDescription: {
    color: '#333',
    fontSize: 16,
    fontWeight: '500',
  },
  transactionDetails: {
    flex: 1,
  },
  transactionIcon: {
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 20,
    height: 40,
    justifyContent: 'center',
    marginRight: 12,
    width: 40,
  },
  transactionInfo: {
    color: '#666',
    fontSize: 12,
    marginTop: 4,
  },
  transactionItem: {
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    elevation: 1,
    flexDirection: 'row',
    marginBottom: 8,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  transactionsSection: {
    flex: 1,
    paddingHorizontal: 20,
  },
  walletSummary: {
    alignItems: 'center',
    backgroundColor: '#2196F3',
    padding: 24,
  },
  walletTitle: {
    color: '#fff',
    fontSize: 16,
    opacity: 0.9,
  },
});

export default SharedWalletScreen;