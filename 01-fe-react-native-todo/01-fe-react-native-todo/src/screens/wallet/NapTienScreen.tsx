import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';

import { ExpenseStackParamList, BankTransferInfo } from '../../types';
import { depositToWallet } from '../../services/walletService';
import { formatCurrency } from '../../utils/tripUtils';
import { COLORS } from '../../utils/constants';

type Props = {
  navigation: StackNavigationProp<ExpenseStackParamList, 'NapTien'>;
};

interface Bank {
  code: string;
  name: string;
  shortName: string;
}

const BANKS: Bank[] = [
  { code: 'VCB', name: 'Ngân hàng TMCP Ngoại thương Việt Nam', shortName: 'Vietcombank' },
  { code: 'TCB', name: 'Ngân hàng TMCP Kỹ thương Việt Nam', shortName: 'Techcombank' },
  { code: 'CTG', name: 'Ngân hàng TMCP Công thương Việt Nam', shortName: 'VietinBank' },
  { code: 'BIDV', name: 'Ngân hàng TMCP Đầu tư và Phát triển Việt Nam', shortName: 'BIDV' },
  { code: 'MBB', name: 'Ngân hàng TMCP Quân đội', shortName: 'MB Bank' },
  { code: 'ACB', name: 'Ngân hàng TMCP Á Châu', shortName: 'ACB' },
  { code: 'SHB', name: 'Ngân hàng TMCP Sài Gòn - Hà Nội', shortName: 'SHB' },
  { code: 'TPB', name: 'Ngân hàng TMCP Tiên Phong', shortName: 'TPBank' },
];

const QUICK_AMOUNTS = [50000, 100000, 200000, 500000, 1000000, 2000000];

const WalletDepositScreen: React.FC<Props> = ({ navigation }) => {
  const [amount, setAmount] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountHolder, setAccountHolder] = useState('');
  const [selectedBank, setSelectedBank] = useState<Bank | null>(null);
  const [showBankModal, setShowBankModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const validateForm = () => {
    const errors: string[] = [];

    if (!amount.trim()) {
      errors.push('Vui lòng nhập số tiền');
    } else {
      const amountNumber = Number(amount);
      if (isNaN(amountNumber) || amountNumber <= 0) {
        errors.push('Số tiền phải là số dương');
      } else if (amountNumber < 10000) {
        errors.push('Số tiền tối thiểu là 10,000 VNĐ');
      } else if (amountNumber > 100000000) {
        errors.push('Số tiền tối đa là 100,000,000 VNĐ');
      }
    }

    if (!selectedBank) {
      errors.push('Vui lòng chọn ngân hàng');
    }

    if (!accountNumber.trim()) {
      errors.push('Vui lòng nhập số tài khoản');
    } else if (accountNumber.trim().length < 6) {
      errors.push('Số tài khoản phải có ít nhất 6 chữ số');
    }

    if (!accountHolder.trim()) {
      errors.push('Vui lòng nhập tên chủ tài khoản');
    } else if (accountHolder.trim().length < 3) {
      errors.push('Tên chủ tài khoản phải có ít nhất 3 ký tự');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  };

  const handleDeposit = async () => {
    const validation = validateForm();
    
    if (!validation.isValid) {
      Alert.alert('Lỗi nhập liệu', validation.errors.join('\n'));
      return;
    }

    if (!selectedBank) return;

    Alert.alert(
      'Xác nhận nạp tiền',
      `Bạn có chắc chắn muốn nạp ${formatCurrency(Number(amount))} từ tài khoản ${accountNumber} (${selectedBank.shortName})?`,
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xác nhận',
          onPress: processDeposit,
        },
      ]
    );
  };

  const processDeposit = async () => {
    if (!selectedBank) return;

    setLoading(true);

    try {
      const bankInfo: BankTransferInfo = {
        bankName: selectedBank.name,
        bankCode: selectedBank.code,
        accountNumber: accountNumber.trim(),
        accountHolder: accountHolder.trim(),
        transferCode: `DP${Date.now()}`,
        transferNote: `Nạp tiền vào ví du lịch - ${formatCurrency(Number(amount))}`,
      };

      await depositToWallet(
        Number(amount),
        bankInfo,
        `Nạp tiền từ ${selectedBank.shortName}`
      );

      Alert.alert(
        'Giao dịch đang xử lý',
        'Yêu cầu nạp tiền đã được gửi. Tiền sẽ được nạp vào ví trong vòng 1-2 phút.',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể thực hiện giao dịch. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const selectQuickAmount = (quickAmount: number) => {
    setAmount(quickAmount.toString());
  };

  const renderBankModal = () => (
    <Modal
      visible={showBankModal}
      transparent={true}
      animationType="slide"
      onRequestClose={() => setShowBankModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Chọn ngân hàng</Text>
            <TouchableOpacity onPress={() => setShowBankModal(false)}>
              <Ionicons name="close" size={24} color={COLORS.textPrimary} />
            </TouchableOpacity>
          </View>
          <ScrollView>
            {BANKS.map((bank) => (
              <TouchableOpacity
                key={bank.code}
                style={[
                  styles.bankItem,
                  selectedBank?.code === bank.code && styles.selectedBankItem
                ]}
                onPress={() => {
                  setSelectedBank(bank);
                  setShowBankModal(false);
                }}
              >
                <View style={styles.bankInfo}>
                  <Text style={styles.bankShortName}>{bank.shortName}</Text>
                  <Text style={styles.bankFullName}>{bank.name}</Text>
                </View>
                {selectedBank?.code === bank.code && (
                  <Ionicons name="checkmark" size={20} color={COLORS.primary} />
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.form}>
        {/* Amount Input */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Số tiền nạp (VNĐ) *</Text>
          <TextInput
            style={styles.amountInput}
            placeholder="0"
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

        {/* Quick Amount Buttons */}
        <View style={styles.quickAmountsSection}>
          <Text style={styles.label}>Chọn nhanh</Text>
          <View style={styles.quickAmountsGrid}>
            {QUICK_AMOUNTS.map((quickAmount) => (
              <TouchableOpacity
                key={quickAmount}
                style={[
                  styles.quickAmountButton,
                  Number(amount) === quickAmount && styles.selectedQuickAmount
                ]}
                onPress={() => selectQuickAmount(quickAmount)}
              >
                <Text style={[
                  styles.quickAmountText,
                  Number(amount) === quickAmount && styles.selectedQuickAmountText
                ]}>
                  {formatCurrency(quickAmount)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Bank Selection */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Ngân hàng *</Text>
          <TouchableOpacity
            style={styles.selectButton}
            onPress={() => setShowBankModal(true)}
          >
            {selectedBank ? (
              <View style={styles.selectedItem}>
                <Text style={styles.selectedText}>{selectedBank.shortName}</Text>
              </View>
            ) : (
              <Text style={styles.placeholder}>Chọn ngân hàng</Text>
            )}
            <Ionicons name="chevron-down" size={20} color={COLORS.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Account Number */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Số tài khoản *</Text>
          <TextInput
            style={styles.input}
            placeholder="Nhập số tài khoản"
            value={accountNumber}
            onChangeText={setAccountNumber}
            keyboardType="numeric"
            maxLength={20}
          />
        </View>

        {/* Account Holder */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Tên chủ tài khoản *</Text>
          <TextInput
            style={styles.input}
            placeholder="Nhập tên chủ tài khoản"
            value={accountHolder}
            onChangeText={setAccountHolder}
            maxLength={100}
            autoCapitalize="words"
          />
        </View>

        {/* Info Note */}
        <View style={styles.infoBox}>
          <Ionicons name="information-circle" size={20} color={COLORS.info} />
          <Text style={styles.infoText}>
            Giao dịch sẽ được xử lý trong vòng 1-2 phút. Vui lòng đảm bảo thông tin ngân hàng chính xác.
          </Text>
        </View>

        {/* Deposit Button */}
        <TouchableOpacity
          style={[styles.depositButton, loading && styles.disabledButton]}
          onPress={handleDeposit}
          disabled={loading}
        >
          <Text style={styles.depositButtonText}>
            {loading ? 'Đang xử lý...' : 'Nạp tiền'}
          </Text>
        </TouchableOpacity>
      </View>

      {renderBankModal()}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  amountInput: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.primary,
    borderRadius: 8,
    borderWidth: 2,
    color: COLORS.textPrimary,
    fontSize: 24,
    fontWeight: 'bold',
    paddingHorizontal: 16,
    paddingVertical: 16,
    textAlign: 'center',
  },
  amountPreview: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: '600',
    marginTop: 8,
    textAlign: 'center',
  },
  bankFullName: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  bankInfo: {
    flex: 1,
  },
  bankItem: {
    alignItems: 'center',
    borderBottomColor: COLORS.border,
    borderBottomWidth: 1,
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  bankShortName: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '600',
  },
  container: {
    backgroundColor: COLORS.background,
    flex: 1,
  },
  depositButton: {
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    marginTop: 20,
    paddingVertical: 16,
  },
  depositButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  disabledButton: {
    backgroundColor: COLORS.textTertiary,
  },
  form: {
    padding: 16,
  },
  infoBox: {
    backgroundColor: COLORS.surface,
    borderLeftColor: COLORS.info,
    borderLeftWidth: 4,
    borderRadius: 8,
    flexDirection: 'row',
    marginBottom: 20,
    padding: 16,
  },
  infoText: {
    color: COLORS.textSecondary,
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    marginLeft: 12,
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
  quickAmountButton: {
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderRadius: 8,
    borderWidth: 1,
    flex: 1,
    minWidth: '30%',
    paddingVertical: 12,
  },
  quickAmountText: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '500',
  },
  quickAmountsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  quickAmountsSection: {
    marginBottom: 20,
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
  selectedBankItem: {
    backgroundColor: COLORS.background,
  },
  selectedItem: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  selectedQuickAmount: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  selectedQuickAmountText: {
    color: '#fff',
  },
  selectedText: {
    color: COLORS.textPrimary,
    fontSize: 16,
  },
});

export default WalletDepositScreen;