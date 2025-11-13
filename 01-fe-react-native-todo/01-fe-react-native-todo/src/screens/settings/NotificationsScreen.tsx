import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';

import { SettingsStackParamList } from '../../types';
import { COLORS } from '../../utils/constants';

type Props = {
  navigation: StackNavigationProp<SettingsStackParamList, 'Notifications'>;
};

interface NotificationSettings {
  enabled: boolean;
  tripReminders: boolean;
  expenseAlerts: boolean;
  budgetWarnings: boolean;
  scheduleNotifications: boolean;
  locationReminders: boolean;
  dailySummary: boolean;
  weeklyReport: boolean;
  sound: boolean;
  vibration: boolean;
}

const NotificationsScreen: React.FC<Props> = ({ navigation }) => {
  const [settings, setSettings] = useState<NotificationSettings>({
    enabled: true,
    tripReminders: true,
    expenseAlerts: true,
    budgetWarnings: true,
    scheduleNotifications: true,
    locationReminders: false,
    dailySummary: true,
    weeklyReport: false,
    sound: true,
    vibration: true,
  });

  const updateSetting = (key: keyof NotificationSettings, value: boolean) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const renderSection = (title: string, children: React.ReactNode) => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );

  const renderNotificationItem = (
    icon: string,
    title: string,
    description: string,
    settingKey: keyof NotificationSettings,
    disabled: boolean = false
  ) => (
    <View style={[styles.notificationItem, disabled && styles.disabledItem]}>
      <View style={styles.itemLeft}>
        <Ionicons name={icon as any} size={22} color={disabled ? '#ccc' : COLORS.primary} />
        <View style={styles.textContainer}>
          <Text style={[styles.itemTitle, disabled && styles.disabledText]}>{title}</Text>
          <Text style={[styles.itemDescription, disabled && styles.disabledText]}>{description}</Text>
        </View>
      </View>
      <Switch
        value={disabled ? false : settings[settingKey]}
        onValueChange={(value) => updateSetting(settingKey, value)}
        disabled={disabled}
        trackColor={{ false: '#767577', true: COLORS.primary + '40' }}
        thumbColor={settings[settingKey] && !disabled ? COLORS.primary : '#f4f3f4'}
      />
    </View>
  );

  const renderTimeSettings = () => (
    <View style={styles.timeSettings}>
      <Text style={styles.timeTitle}>Thời gian nhận thông báo</Text>
      
      <TouchableOpacity 
        style={styles.timeItem}
        onPress={() => Alert.alert('Thời gian', 'Tính năng sắp được cập nhật')}
      >
        <Text style={styles.timeLabel}>Báo cáo hàng ngày</Text>
        <Text style={styles.timeValue}>20:00</Text>
      </TouchableOpacity>
      
      <TouchableOpacity 
        style={styles.timeItem}
        onPress={() => Alert.alert('Thời gian', 'Tính năng sắp được cập nhật')}
      >
        <Text style={styles.timeLabel}>Báo cáo hàng tuần</Text>
        <Text style={styles.timeValue}>Chủ nhật, 09:00</Text>
      </TouchableOpacity>
      
      <TouchableOpacity 
        style={styles.timeItem}
        onPress={() => Alert.alert('Thời gian', 'Tính năng sắp được cập nhật')}
      >
        <Text style={styles.timeLabel}>Nhắc nhở lịch trình</Text>
        <Text style={styles.timeValue}>30 phút trước</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {renderSection('Cài đặt chung', (
        <>
          {renderNotificationItem(
            'notifications-outline',
            'Bật thông báo',
            'Cho phép ứng dụng gửi thông báo',
            'enabled'
          )}
          
          {renderNotificationItem(
            'volume-high-outline',
            'Âm thanh',
            'Phát âm thanh khi có thông báo',
            'sound',
            !settings.enabled
          )}
          
          {renderNotificationItem(
            'phone-portrait-outline',
            'Rung',
            'Rung thiết bị khi có thông báo',
            'vibration',
            !settings.enabled
          )}
        </>
      ))}

      {renderSection('Chuyến đi & Lịch trình', (
        <>
          {renderNotificationItem(
            'airplane-outline',
            'Nhắc nhở chuyến đi',
            'Thông báo về chuyến đi sắp tới',
            'tripReminders',
            !settings.enabled
          )}
          
          {renderNotificationItem(
            'calendar-outline',
            'Thông báo lịch trình',
            'Nhắc nhở về các hoạt động trong ngày',
            'scheduleNotifications',
            !settings.enabled
          )}
          
          {renderNotificationItem(
            'location-outline',
            'Nhắc nhở địa điểm',
            'Thông báo khi đến gần địa điểm đã lưu',
            'locationReminders',
            !settings.enabled
          )}
        </>
      ))}

      {renderSection('Chi tiêu & Ngân sách', (
        <>
          {renderNotificationItem(
            'card-outline',
            'Cảnh báo chi tiêu',
            'Thông báo khi có giao dịch mới',
            'expenseAlerts',
            !settings.enabled
          )}
          
          {renderNotificationItem(
            'warning-outline',
            'Cảnh báo ngân sách',
            'Nhắc nhở khi sắp vượt ngân sách',
            'budgetWarnings',
            !settings.enabled
          )}
        </>
      ))}

      {renderSection('Báo cáo định kỳ', (
        <>
          {renderNotificationItem(
            'today-outline',
            'Tóm tắt hàng ngày',
            'Báo cáo chi tiêu cuối ngày',
            'dailySummary',
            !settings.enabled
          )}
          
          {renderNotificationItem(
            'stats-chart-outline',
            'Báo cáo hàng tuần',
            'Tổng kết chi tiêu trong tuần',
            'weeklyReport',
            !settings.enabled
          )}
        </>
      ))}

      {settings.enabled && renderTimeSettings()}

      <View style={styles.infoSection}>
        <Ionicons name="information-circle-outline" size={20} color={COLORS.primary} />
        <View style={styles.infoContent}>
          <Text style={styles.infoTitle}>Quản lý thông báo</Text>
          <Text style={styles.infoText}>
            Bạn có thể thay đổi cài đặt thông báo trong phần Cài đặt hệ thống của thiết bị.
          </Text>
        </View>
      </View>

      <TouchableOpacity 
        style={styles.systemSettingsButton}
        onPress={() => {
          Alert.alert(
            'Cài đặt hệ thống',
            'Mở cài đặt thông báo của hệ thống?',
            [
              { text: 'Hủy', style: 'cancel' },
              { text: 'Mở', onPress: () => {
                Alert.alert('Thông báo', 'Tính năng sắp được cập nhật');
              }}
            ]
          );
        }}
      >
        <Ionicons name="settings-outline" size={20} color={COLORS.primary} />
        <Text style={styles.systemSettingsText}>Cài đặt hệ thống</Text>
        <Ionicons name="chevron-forward" size={20} color="#666" />
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f5f5f5',
    flex: 1,
  },
  disabledItem: {
    opacity: 0.5,
  },
  disabledText: {
    color: '#ccc',
  },
  infoContent: {
    flex: 1,
    marginLeft: 12,
  },
  infoSection: {
    alignItems: 'flex-start',
    backgroundColor: '#E3F2FD',
    borderRadius: 12,
    flexDirection: 'row',
    marginBottom: 16,
    marginHorizontal: 16,
    padding: 16,
  },
  infoText: {
    color: '#1976D2',
    fontSize: 12,
    lineHeight: 18,
  },
  infoTitle: {
    color: '#1976D2',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  itemDescription: {
    color: '#666',
    fontSize: 12,
  },
  itemLeft: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
  },
  itemTitle: {
    color: '#333',
    fontSize: 16,
    marginBottom: 2,
  },
  notificationItem: {
    alignItems: 'center',
    borderBottomColor: '#f8f8f8',
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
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
  systemSettingsButton: {
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    flexDirection: 'row',
    marginBottom: 20,
    marginHorizontal: 16,
    padding: 16,
  },
  systemSettingsText: {
    color: '#333',
    flex: 1,
    fontSize: 16,
    marginLeft: 12,
  },
  textContainer: {
    flex: 1,
    marginLeft: 12,
  },
  timeItem: {
    alignItems: 'center',
    borderBottomColor: '#f0f0f0',
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  timeLabel: {
    color: '#666',
    fontSize: 14,
  },
  timeSettings: {
    backgroundColor: '#fff',
    borderRadius: 12,
    margin: 16,
    padding: 20,
  },
  timeTitle: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 16,
  },
  timeValue: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '600',
  },
});

export default NotificationsScreen;