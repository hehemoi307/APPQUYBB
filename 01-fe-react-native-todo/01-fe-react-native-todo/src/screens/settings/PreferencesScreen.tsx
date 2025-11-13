import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { SettingsStackParamList } from '../../types';
import { COLORS } from '../../utils/constants';

type Props = {
  navigation: StackNavigationProp<SettingsStackParamList, 'Preferences'>;
};

interface AppPreferences {
  // Display
  darkMode: boolean;
  fontSize: 'small' | 'medium' | 'large';
  showImages: boolean;
  
  // Currency & Language
  currency: 'VND' | 'USD' | 'EUR' | 'JPY';
  language: 'vi' | 'en';
  dateFormat: 'dd/mm/yyyy' | 'mm/dd/yyyy' | 'yyyy-mm-dd';
  
  // Privacy & Security
  requireAuth: boolean;
  biometricAuth: boolean;
  autoLock: boolean;
  
  // Features
  autoSync: boolean;
  offlineMode: boolean;
  smartNotifications: boolean;
  locationServices: boolean;
  
  // Data Management
  cacheSize: 'small' | 'medium' | 'large';
  autoBackup: boolean;
  backupFrequency: 'daily' | 'weekly' | 'monthly';
}

const PreferencesScreen: React.FC<Props> = ({ navigation }) => {
  const [preferences, setPreferences] = useState<AppPreferences>({
    darkMode: false,
    fontSize: 'medium',
    showImages: true,
    currency: 'VND',
    language: 'vi',
    dateFormat: 'dd/mm/yyyy',
    requireAuth: false,
    biometricAuth: false,
    autoLock: true,
    autoSync: true,
    offlineMode: false,
    smartNotifications: true,
    locationServices: true,
    cacheSize: 'medium',
    autoBackup: true,
    backupFrequency: 'weekly',
  });

  const [showCurrencyModal, setShowCurrencyModal] = useState(false);
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [showDateFormatModal, setShowDateFormatModal] = useState(false);
  const [showFontSizeModal, setShowFontSizeModal] = useState(false);

  const currencyOptions = [
    { code: 'VND', name: 'Việt Nam Đồng', symbol: '₫' },
    { code: 'USD', name: 'US Dollar', symbol: '$' },
    { code: 'EUR', name: 'Euro', symbol: '€' },
    { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
  ];

  const languageOptions = [
    { code: 'vi', name: 'Tiếng Việt', flag: '🇻🇳' },
    { code: 'en', name: 'English', flag: '🇺🇸' },
  ];

  const dateFormatOptions = [
    { format: 'dd/mm/yyyy', example: '31/12/2024' },
    { format: 'mm/dd/yyyy', example: '12/31/2024' },
    { format: 'yyyy-mm-dd', example: '2024-12-31' },
  ];

  const fontSizeOptions = [
    { size: 'small', label: 'Nhỏ', example: 'Aa' },
    { size: 'medium', label: 'Vừa', example: 'Aa' },
    { size: 'large', label: 'Lớn', example: 'Aa' },
  ];

  useEffect(() => {
    loadPreferences();
  }, []);

  const loadPreferences = async () => {
    try {
      const preferencesData = await AsyncStorage.getItem('app_preferences');
      if (preferencesData) {
        setPreferences(JSON.parse(preferencesData));
      }
    } catch (error) {
      console.error('Error loading preferences:', error);
    }
  };

  const savePreferences = async (newPreferences: AppPreferences) => {
    try {
      await AsyncStorage.setItem('app_preferences', JSON.stringify(newPreferences));
      setPreferences(newPreferences);
    } catch (error) {
      console.error('Error saving preferences:', error);
      Alert.alert('Lỗi', 'Không thể lưu cài đặt');
    }
  };

  const updatePreference = (key: keyof AppPreferences, value: any) => {
    const newPreferences = { ...preferences, [key]: value };
    savePreferences(newPreferences);
  };

  const renderSection = (title: string, children: React.ReactNode) => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );

  const renderToggleItem = (
    icon: string,
    title: string,
    description: string,
    value: boolean,
    onToggle: (value: boolean) => void
  ) => (
    <View style={styles.preferenceItem}>
      <View style={styles.preferenceItemLeft}>
        <Ionicons name={icon as any} size={22} color={COLORS.primary} />
        <View style={styles.preferenceTextContainer}>
          <Text style={styles.preferenceTitle}>{title}</Text>
          <Text style={styles.preferenceDescription}>{description}</Text>
        </View>
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: '#767577', true: COLORS.primary + '40' }}
        thumbColor={value ? COLORS.primary : '#f4f3f4'}
      />
    </View>
  );

  const renderSelectItem = (
    icon: string,
    title: string,
    description: string,
    currentValue: string,
    onPress: () => void
  ) => (
    <TouchableOpacity style={styles.preferenceItem} onPress={onPress}>
      <View style={styles.preferenceItemLeft}>
        <Ionicons name={icon as any} size={22} color={COLORS.primary} />
        <View style={styles.preferenceTextContainer}>
          <Text style={styles.preferenceTitle}>{title}</Text>
          <Text style={styles.preferenceDescription}>{description}</Text>
        </View>
      </View>
      <View style={styles.preferenceItemRight}>
        <Text style={styles.currentValueText}>{currentValue}</Text>
        <Ionicons name="chevron-forward" size={20} color="#666" />
      </View>
    </TouchableOpacity>
  );

  const renderModal = (
    visible: boolean,
    onClose: () => void,
    title: string,
    options: any[],
    currentValue: string,
    onSelect: (value: string) => void,
    renderOption: (option: any) => React.ReactNode
  ) => (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{title}</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color="#333" />
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.optionsList}>
            {options.map((option, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.optionItem,
                  currentValue === option.code || currentValue === option.format || currentValue === option.size
                    ? styles.selectedOption : {}
                ]}
                onPress={() => {
                  const value = option.code || option.format || option.size;
                  onSelect(value);
                  onClose();
                }}
              >
                {renderOption(option)}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {renderSection('Giao diện', (
        <>
          {renderToggleItem(
            'moon-outline',
            'Chế độ tối',
            'Bật giao diện tối để bảo vệ mắt',
            preferences.darkMode,
            (value) => updatePreference('darkMode', value)
          )}
          
          {renderSelectItem(
            'text-outline',
            'Kích thước chữ',
            'Chọn kích thước phù hợp với bạn',
            fontSizeOptions.find(f => f.size === preferences.fontSize)?.label || 'Vừa',
            () => setShowFontSizeModal(true)
          )}
          
          {renderToggleItem(
            'image-outline',
            'Hiển thị hình ảnh',
            'Tự động tải và hiển thị hình ảnh',
            preferences.showImages,
            (value) => updatePreference('showImages', value)
          )}
        </>
      ))}

      {renderSection('Khu vực & Ngôn ngữ', (
        <>
          {renderSelectItem(
            'language-outline',
            'Ngôn ngữ',
            'Chọn ngôn ngữ hiển thị',
            languageOptions.find(l => l.code === preferences.language)?.name || 'Tiếng Việt',
            () => setShowLanguageModal(true)
          )}
          
          {renderSelectItem(
            'card-outline',
            'Tiền tệ',
            'Đơn vị tiền tệ mặc định',
            currencyOptions.find(c => c.code === preferences.currency)?.name || 'Việt Nam Đồng',
            () => setShowCurrencyModal(true)
          )}
          
          {renderSelectItem(
            'calendar-outline',
            'Định dạng ngày',
            'Cách hiển thị ngày tháng',
            preferences.dateFormat,
            () => setShowDateFormatModal(true)
          )}
        </>
      ))}

      {renderSection('Bảo mật & Quyền riêng tư', (
        <>
          {renderToggleItem(
            'lock-closed-outline',
            'Yêu cầu xác thực',
            'Bảo vệ ứng dụng bằng mật khẩu',
            preferences.requireAuth,
            (value) => updatePreference('requireAuth', value)
          )}
          
          {renderToggleItem(
            'finger-print-outline',
            'Xác thực sinh trắc học',
            'Sử dụng vân tay hoặc FaceID',
            preferences.biometricAuth,
            (value) => updatePreference('biometricAuth', value)
          )}
          
          {renderToggleItem(
            'shield-checkmark-outline',
            'Tự động khóa',
            'Khóa ứng dụng khi không sử dụng',
            preferences.autoLock,
            (value) => updatePreference('autoLock', value)
          )}
        </>
      ))}

      {renderSection('Tính năng', (
        <>
          {renderToggleItem(
            'sync-outline',
            'Tự động đồng bộ',
            'Đồng bộ dữ liệu trên các thiết bị',
            preferences.autoSync,
            (value) => updatePreference('autoSync', value)
          )}
          
          {renderToggleItem(
            'cloud-offline-outline',
            'Chế độ ngoại tuyến',
            'Sử dụng ứng dụng khi không có mạng',
            preferences.offlineMode,
            (value) => updatePreference('offlineMode', value)
          )}
          
          {renderToggleItem(
            'notifications-outline',
            'Thông báo thông minh',
            'Gợi ý và nhắc nhở thông minh',
            preferences.smartNotifications,
            (value) => updatePreference('smartNotifications', value)
          )}
          
          {renderToggleItem(
            'location-outline',
            'Dịch vụ định vị',
            'Cho phép truy cập vị trí hiện tại',
            preferences.locationServices,
            (value) => updatePreference('locationServices', value)
          )}
        </>
      ))}

      {renderSection('Quản lý dữ liệu', (
        <>
          {renderToggleItem(
            'cloud-upload-outline',
            'Tự động sao lưu',
            'Sao lưu dữ liệu định kỳ',
            preferences.autoBackup,
            (value) => updatePreference('autoBackup', value)
          )}
          
          <TouchableOpacity 
            style={styles.preferenceItem}
            onPress={() => {
              Alert.alert(
                'Xóa bộ nhớ cache',
                'Bạn có chắc chắn muốn xóa tất cả dữ liệu cache?',
                [
                  { text: 'Hủy', style: 'cancel' },
                  { text: 'Xóa', style: 'destructive', onPress: () => {
                    Alert.alert('Thành công', 'Đã xóa bộ nhớ cache');
                  }}
                ]
              );
            }}
          >
            <View style={styles.preferenceItemLeft}>
              <Ionicons name="trash-outline" size={22} color="#FF4444" />
              <View style={styles.preferenceTextContainer}>
                <Text style={[styles.preferenceTitle, { color: '#FF4444' }]}>Xóa bộ nhớ cache</Text>
                <Text style={styles.preferenceDescription}>Giải phóng dung lượng lưu trữ</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#666" />
          </TouchableOpacity>
        </>
      ))}

      {/* Modals */}
      {renderModal(
        showCurrencyModal,
        () => setShowCurrencyModal(false),
        'Chọn tiền tệ',
        currencyOptions,
        preferences.currency,
        (value) => updatePreference('currency', value),
        (option) => (
          <View style={styles.optionContent}>
            <Text style={styles.optionSymbol}>{option.symbol}</Text>
            <View>
              <Text style={styles.optionName}>{option.name}</Text>
              <Text style={styles.optionCode}>{option.code}</Text>
            </View>
          </View>
        )
      )}

      {renderModal(
        showLanguageModal,
        () => setShowLanguageModal(false),
        'Chọn ngôn ngữ',
        languageOptions,
        preferences.language,
        (value) => updatePreference('language', value),
        (option) => (
          <View style={styles.optionContent}>
            <Text style={styles.optionFlag}>{option.flag}</Text>
            <Text style={styles.optionName}>{option.name}</Text>
          </View>
        )
      )}

      {renderModal(
        showDateFormatModal,
        () => setShowDateFormatModal(false),
        'Chọn định dạng ngày',
        dateFormatOptions,
        preferences.dateFormat,
        (value) => updatePreference('dateFormat', value),
        (option) => (
          <View style={styles.optionContent}>
            <Text style={styles.optionName}>{option.format}</Text>
            <Text style={styles.optionExample}>Ví dụ: {option.example}</Text>
          </View>
        )
      )}

      {renderModal(
        showFontSizeModal,
        () => setShowFontSizeModal(false),
        'Chọn kích thước chữ',
        fontSizeOptions,
        preferences.fontSize,
        (value) => updatePreference('fontSize', value),
        (option) => (
          <View style={styles.optionContent}>
            <Text style={styles.optionName}>{option.label}</Text>
            <Text style={[
              styles.fontSizeExample,
              option.size === 'small' && { fontSize: 12 },
              option.size === 'medium' && { fontSize: 16 },
              option.size === 'large' && { fontSize: 20 },
            ]}>
              {option.example}
            </Text>
          </View>
        )
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f5f5f5',
    flex: 1,
  },
  currentValueText: {
    color: '#666',
    fontSize: 14,
    marginRight: 8,
  },
  fontSizeExample: {
    color: COLORS.primary,
    fontWeight: 'bold',
    marginLeft: 12,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '70%',
  },
  modalHeader: {
    alignItems: 'center',
    borderBottomColor: '#eee',
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
  },
  modalOverlay: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalTitle: {
    color: '#333',
    fontSize: 18,
    fontWeight: '600',
  },
  optionCode: {
    color: '#666',
    fontSize: 12,
    marginTop: 2,
  },
  optionContent: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  optionExample: {
    color: '#666',
    fontSize: 12,
    marginTop: 2,
  },
  optionFlag: {
    fontSize: 24,
    marginRight: 12,
  },
  optionItem: {
    borderBottomColor: '#f0f0f0',
    borderBottomWidth: 1,
    padding: 16,
  },
  optionName: {
    color: '#333',
    fontSize: 16,
    fontWeight: '500',
  },
  optionSymbol: {
    color: COLORS.primary,
    fontSize: 24,
    fontWeight: 'bold',
    marginRight: 12,
    width: 30,
  },
  optionsList: {
    maxHeight: 400,
  },
  preferenceDescription: {
    color: '#666',
    fontSize: 12,
  },
  preferenceItem: {
    alignItems: 'center',
    borderBottomColor: '#f8f8f8',
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  preferenceItemLeft: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
  },
  preferenceItemRight: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  preferenceTextContainer: {
    flex: 1,
    marginLeft: 12,
  },
  preferenceTitle: {
    color: '#333',
    fontSize: 16,
    marginBottom: 2,
  },
  section: {
    backgroundColor: '#fff',
    marginBottom: 16,
    paddingVertical: 8,
  },
  sectionTitle: {
    borderBottomColor: '#f0f0f0',
    borderBottomWidth: 1,
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  selectedOption: {
    backgroundColor: '#e3f2fd',
  },
});

export default PreferencesScreen;