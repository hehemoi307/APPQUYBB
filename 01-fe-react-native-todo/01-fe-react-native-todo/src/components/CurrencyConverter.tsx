import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Modal,
  ScrollView,
  FlatList
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import CurrencyExchangeService, { Currency, CurrencyConversion, ExchangeRate } from '../services/CurrencyExchangeService';
import ToastService from '../services/ToastService';

interface CurrencyConverterProps {
  visible: boolean;
  onClose: () => void;
}

export default function CurrencyConverter({ visible, onClose }: CurrencyConverterProps) {
  const { theme } = useTheme();
  const [amount, setAmount] = useState('1');
  const [fromCurrency, setFromCurrency] = useState<Currency>(CurrencyExchangeService.getCurrency('VND')!);
  const [toCurrency, setToCurrency] = useState<Currency>(CurrencyExchangeService.getCurrency('USD')!);
  const [conversion, setConversion] = useState<CurrencyConversion | null>(null);
  const [showCurrencyList, setShowCurrencyList] = useState(false);
  const [selectingFor, setSelectingFor] = useState<'from' | 'to'>('from');
  const [popularRates, setPopularRates] = useState<ExchangeRate[]>([]);
  const [loading, setLoading] = useState(false);

  const styles = themedStyles(theme);
  const currencies = CurrencyExchangeService.getAllCurrencies();

  useEffect(() => {
    if (visible) {
      convertCurrency();
      loadPopularRates();
    }
  }, [visible, amount, fromCurrency, toCurrency]);

  const convertCurrency = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      setConversion(null);
      return;
    }

    try {
      setLoading(true);
      const result = await CurrencyExchangeService.convertCurrency(
        parseFloat(amount),
        fromCurrency.code,
        toCurrency.code,
        true // Include fees
      );
      setConversion(result);
    } catch (error) {
      ToastService.error('Không thể chuyển đổi tiền tệ');
    } finally {
      setLoading(false);
    }
  };

  const loadPopularRates = async () => {
    try {
      const popularCurrencies = ['USD', 'EUR', 'GBP', 'JPY', 'CNY'];
      const rates = await CurrencyExchangeService.getMultipleRates('VND', popularCurrencies);
      setPopularRates(rates);
    } catch (error) {
      console.error('Error loading popular rates:', error);
    }
  };

  const swapCurrencies = () => {
    const temp = fromCurrency;
    setFromCurrency(toCurrency);
    setToCurrency(temp);
  };

  const selectCurrency = (currency: Currency) => {
    if (selectingFor === 'from') {
      setFromCurrency(currency);
    } else {
      setToCurrency(currency);
    }
    setShowCurrencyList(false);
  };

  const openCurrencyList = (type: 'from' | 'to') => {
    setSelectingFor(type);
    setShowCurrencyList(true);
  };

  const renderCurrencyItem = ({ item }: { item: Currency }) => (
    <TouchableOpacity
      style={styles.currencyItem}
      onPress={() => selectCurrency(item)}
    >
      <View style={styles.currencyInfo}>
        <Text style={styles.currencyFlag}>{item.flag}</Text>
        <View style={styles.currencyText}>
          <Text style={styles.currencyCode}>{item.code}</Text>
          <Text style={styles.currencyName}>{item.name}</Text>
        </View>
        <Text style={styles.currencySymbol}>{item.symbol}</Text>
      </View>
    </TouchableOpacity>
  );

  const renderPopularRate = ({ item }: { item: ExchangeRate }) => {
    const targetCurrency = CurrencyExchangeService.getCurrency(item.to);
    return (
      <TouchableOpacity
        style={styles.popularRateItem}
        onPress={() => {
          if (targetCurrency) {
            setToCurrency(targetCurrency);
          }
        }}
      >
        <View style={styles.rateInfo}>
          <Text style={styles.rateFromTo}>1 {item.from} = </Text>
          <Text style={styles.rateValue}>
            {CurrencyExchangeService.formatCurrency(item.rate, item.to)}
          </Text>
        </View>
        <View style={styles.rateSource}>
          <Text style={styles.rateSourceText}>
            {item.source === 'live' ? '🟢 Trực tiếp' : '🔴 Ngoại tuyến'}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Quy đổi tiền tệ</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color={theme.text} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Amount Input */}
          <View style={styles.amountSection}>
            <Text style={styles.sectionTitle}>Số tiền</Text>
            <TextInput
              style={styles.amountInput}
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
              placeholder="Nhập số tiền..."
              placeholderTextColor={theme.textSecondary}
            />
          </View>

          {/* Currency Selection */}
          <View style={styles.currencySection}>
            <Text style={styles.sectionTitle}>Chuyển đổi</Text>
            
            {/* From Currency */}
            <TouchableOpacity
              style={styles.currencySelector}
              onPress={() => openCurrencyList('from')}
            >
              <View style={styles.currencyDisplay}>
                <Text style={styles.currencyDisplayFlag}>{fromCurrency.flag}</Text>
                <View style={styles.currencyDisplayInfo}>
                  <Text style={styles.currencyDisplayCode}>{fromCurrency.code}</Text>
                  <Text style={styles.currencyDisplayName}>{fromCurrency.name}</Text>
                </View>
                <Ionicons name="chevron-down" size={20} color={theme.textSecondary} />
              </View>
            </TouchableOpacity>

            {/* Swap Button */}
            <View style={styles.swapContainer}>
              <TouchableOpacity style={styles.swapButton} onPress={swapCurrencies}>
                <Ionicons name="swap-vertical" size={20} color={theme.primary} />
              </TouchableOpacity>
            </View>

            {/* To Currency */}
            <TouchableOpacity
              style={styles.currencySelector}
              onPress={() => openCurrencyList('to')}
            >
              <View style={styles.currencyDisplay}>
                <Text style={styles.currencyDisplayFlag}>{toCurrency.flag}</Text>
                <View style={styles.currencyDisplayInfo}>
                  <Text style={styles.currencyDisplayCode}>{toCurrency.code}</Text>
                  <Text style={styles.currencyDisplayName}>{toCurrency.name}</Text>
                </View>
                <Ionicons name="chevron-down" size={20} color={theme.textSecondary} />
              </View>
            </TouchableOpacity>
          </View>

          {/* Conversion Result */}
          {conversion && (
            <View style={styles.resultSection}>
              <Text style={styles.sectionTitle}>Kết quả</Text>
              <View style={styles.resultCard}>
                <View style={styles.resultMain}>
                  <Text style={styles.resultAmount}>
                    {CurrencyExchangeService.formatCurrency(conversion.convertedAmount, conversion.toCurrency.code)}
                  </Text>
                  <Text style={styles.resultRate}>
                    1 {conversion.fromCurrency.code} = {conversion.exchangeRate.toFixed(4)} {conversion.toCurrency.code}
                  </Text>
                </View>
                
                {conversion.fees && (
                  <View style={styles.resultFees}>
                    <View style={styles.feeItem}>
                      <Text style={styles.feeLabel}>Phí giao dịch:</Text>
                      <Text style={styles.feeValue}>
                        {CurrencyExchangeService.formatCurrency(conversion.fees, conversion.toCurrency.code)}
                      </Text>
                    </View>
                    <View style={styles.feeItem}>
                      <Text style={styles.feeLabelTotal}>Tổng cộng:</Text>
                      <Text style={styles.feeValueTotal}>
                        {CurrencyExchangeService.formatCurrency(conversion.total!, conversion.toCurrency.code)}
                      </Text>
                    </View>
                  </View>
                )}
              </View>
            </View>
          )}

          {/* Popular Exchange Rates */}
          {popularRates.length > 0 && (
            <View style={styles.popularSection}>
              <Text style={styles.sectionTitle}>Tỷ giá phổ biến (VND)</Text>
              <FlatList
                data={popularRates}
                renderItem={renderPopularRate}
                keyExtractor={(item) => `${item.from}_${item.to}`}
                scrollEnabled={false}
              />
            </View>
          )}

          {/* Travel Tips */}
          <View style={styles.tipsSection}>
            <Text style={styles.sectionTitle}>Mẹo du lịch</Text>
            {CurrencyExchangeService.getCurrencyTips(toCurrency.code).map((tip, index) => (
              <View key={index} style={styles.tipItem}>
                <Ionicons name="bulb-outline" size={16} color={theme.warning} />
                <Text style={styles.tipText}>{tip}</Text>
              </View>
            ))}
          </View>
        </ScrollView>

        {/* Currency Selection Modal */}
        <Modal
          visible={showCurrencyList}
          animationType="slide"
          presentationStyle="pageSheet"
        >
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Chọn tiền tệ</Text>
              <TouchableOpacity onPress={() => setShowCurrencyList(false)}>
                <Ionicons name="close" size={24} color={theme.text} />
              </TouchableOpacity>
            </View>
            
            <FlatList
              data={currencies}
              renderItem={renderCurrencyItem}
              keyExtractor={(item) => item.code}
              style={styles.currencyList}
            />
          </View>
        </Modal>
      </View>
    </Modal>
  );
}

const themedStyles = (theme: any) => StyleSheet.create({
  amountInput: {
    backgroundColor: theme.surface,
    borderColor: theme.border,
    borderRadius: 12,
    borderWidth: 1,
    color: theme.text,
    fontSize: 24,
    fontWeight: '600',
    padding: 16,
    textAlign: 'center',
  },
  amountSection: {
    marginBottom: 24,
  },
  closeButton: {
    padding: 4,
  },
  container: {
    backgroundColor: theme.background,
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  currencyCode: {
    color: theme.text,
    fontSize: 16,
    fontWeight: '600',
  },
  currencyDisplay: {
    alignItems: 'center',
    flexDirection: 'row',
    padding: 16,
  },
  currencyDisplayCode: {
    color: theme.text,
    fontSize: 16,
    fontWeight: '600',
  },
  currencyDisplayFlag: {
    fontSize: 24,
    marginRight: 12,
  },
  currencyDisplayInfo: {
    flex: 1,
  },
  currencyDisplayName: {
    color: theme.textSecondary,
    fontSize: 14,
  },
  currencyFlag: {
    fontSize: 24,
    marginRight: 12,
  },
  currencyInfo: {
    alignItems: 'center',
    flexDirection: 'row',
    padding: 16,
  },
  currencyItem: {
    backgroundColor: theme.surface,
    borderBottomColor: theme.border,
    borderBottomWidth: 1,
  },
  currencyList: {
    flex: 1,
  },
  currencyName: {
    color: theme.textSecondary,
    fontSize: 14,
  },
  currencySection: {
    marginBottom: 24,
  },
  currencySelector: {
    backgroundColor: theme.surface,
    borderColor: theme.border,
    borderRadius: 12,
    borderWidth: 1,
  },
  currencySymbol: {
    color: theme.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  currencyText: {
    flex: 1,
  },
  feeItem: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  feeLabel: {
    color: theme.textSecondary,
    fontSize: 14,
  },
  feeLabelTotal: {
    color: theme.text,
    fontSize: 16,
    fontWeight: '600',
  },
  feeValue: {
    color: theme.text,
    fontSize: 14,
  },
  feeValueTotal: {
    color: theme.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    alignItems: 'center',
    backgroundColor: theme.surface,
    borderBottomColor: theme.border,
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    paddingTop: 50,
  },
  modalContainer: {
    backgroundColor: theme.background,
    flex: 1,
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
    fontSize: 18,
    fontWeight: '600',
  },
  popularRateItem: {
    alignItems: 'center',
    backgroundColor: theme.surface,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
    padding: 12,
  },
  popularSection: {
    marginBottom: 24,
  },
  rateFromTo: {
    color: theme.textSecondary,
    fontSize: 14,
  },
  rateInfo: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  rateSource: {
    alignItems: 'flex-end',
  },
  rateSourceText: {
    color: theme.textSecondary,
    fontSize: 12,
  },
  rateValue: {
    color: theme.text,
    fontSize: 16,
    fontWeight: '600',
  },
  resultAmount: {
    color: theme.primary,
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  resultCard: {
    backgroundColor: theme.surface,
    borderRadius: 12,
    elevation: 2,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  resultFees: {
    borderTopColor: theme.border,
    borderTopWidth: 1,
    paddingTop: 16,
  },
  resultMain: {
    alignItems: 'center',
    marginBottom: 16,
  },
  resultRate: {
    color: theme.textSecondary,
    fontSize: 14,
  },
  resultSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    color: theme.text,
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  swapButton: {
    alignItems: 'center',
    backgroundColor: theme.surface,
    borderColor: theme.border,
    borderRadius: 20,
    borderWidth: 1,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  swapContainer: {
    alignItems: 'center',
    marginVertical: 8,
  },
  tipItem: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    marginBottom: 8,
  },
  tipText: {
    color: theme.text,
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    marginLeft: 8,
  },
  tipsSection: {
    marginBottom: 24,
  },
  title: {
    color: theme.text,
    fontSize: 20,
    fontWeight: '600',
  },
});