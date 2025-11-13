import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { SettingsStackParamList } from '../../types';
import { COLORS } from '../../utils/constants';

type Props = {
  navigation: StackNavigationProp<SettingsStackParamList, 'SettingsHome'>;
};

interface UserProfile {
  name: string;
  email: string;
  avatar?: string;
  joinDate: string;
}

interface AppSettings {
  notifications: boolean;
  darkMode: boolean;
  autoBackup: boolean;
  currency: 'VND' | 'USD';
  language: 'vi' | 'en';
}

const SettingsHomeScreen: React.FC<Props> = ({ navigation }) => {
  const [profile, setProfile] = useState<UserProfile>({
    name: 'Người dùng',
    email: 'user@example.com',
    joinDate: new Date().toLocaleDateString('vi-VN'),
  });
  
  const [settings, setSettings] = useState<AppSettings>({
    notifications: true,
    darkMode: false,
    autoBackup: true,
    currency: 'VND',
    language: 'vi',
  });

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const profileData = await AsyncStorage.getItem('user_profile');
      const settingsData = await AsyncStorage.getItem('app_settings');
      
      if (profileData) {
        setProfile(JSON.parse(profileData));
      }
      
      if (settingsData) {
        setSettings(JSON.parse(settingsData));
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const saveSettings = async (newSettings: AppSettings) => {
    try {
      await AsyncStorage.setItem('app_settings', JSON.stringify(newSettings));
      setSettings(newSettings);
    } catch (error) {
      console.error('Error saving settings:', error);
      Alert.alert('Lỗi', 'Không thể lưu cài đặt');
    }
  };

  const toggleNotifications = () => {
    const newSettings = { ...settings, notifications: !settings.notifications };
    saveSettings(newSettings);
  };

  const toggleAutoBackup = () => {
    const newSettings = { ...settings, autoBackup: !settings.autoBackup };
    saveSettings(newSettings);
  };

  const renderProfileSection = () => (
    <View style={styles.profileSection}>
      <View style={styles.profileHeader}>
        <View style={styles.avatarContainer}>
          {profile.avatar ? (
            <Image source={{ uri: profile.avatar }} style={styles.avatar} />
          ) : (
            <View style={styles.defaultAvatar}>
              <Ionicons name="person" size={32} color="#fff" />
            </View>
          )}
        </View>
        <View style={styles.profileInfo}>
          <Text style={styles.profileName}>{profile.name}</Text>
          <Text style={styles.profileEmail}>{profile.email}</Text>
          <Text style={styles.joinDate}>Tham gia từ {profile.joinDate}</Text>
        </View>
        <TouchableOpacity 
          style={styles.editProfileButton}
          onPress={() => navigation.navigate('Profile')}
        >
          <Ionicons name="pencil" size={20} color={COLORS.primary} />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderSettingsItem = (
    iconName: string,
    title: string,
    subtitle?: string,
    onPress?: () => void,
    rightElement?: React.ReactNode,
    showArrow: boolean = true
  ) => (
    <TouchableOpacity 
      style={styles.settingsItem}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={styles.settingsItemLeft}>
        <View style={styles.settingsIcon}>
          <Ionicons name={iconName as any} size={22} color={COLORS.primary} />
        </View>
        <View style={styles.settingsTextContainer}>
          <Text style={styles.settingsTitle}>{title}</Text>
          {subtitle && <Text style={styles.settingsSubtitle}>{subtitle}</Text>}
        </View>
      </View>
      <View style={styles.settingsItemRight}>
        {rightElement}
        {showArrow && onPress && (
          <Ionicons name="chevron-forward" size={20} color="#666" />
        )}
      </View>
    </TouchableOpacity>
  );

  const renderQuickSettings = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Cài đặt nhanh</Text>
      
      {renderSettingsItem(
        'notifications-outline',
        'Thông báo',
        settings.notifications ? 'Đã bật' : 'Đã tắt',
        undefined,
        <Switch
          value={settings.notifications}
          onValueChange={toggleNotifications}
          trackColor={{ false: '#767577', true: COLORS.primary + '40' }}
          thumbColor={settings.notifications ? COLORS.primary : '#f4f3f4'}
        />,
        false
      )}

      {renderSettingsItem(
        'cloud-upload-outline',
        'Tự động sao lưu',
        settings.autoBackup ? 'Đã bật' : 'Đã tắt',
        undefined,
        <Switch
          value={settings.autoBackup}
          onValueChange={toggleAutoBackup}
          trackColor={{ false: '#767577', true: COLORS.primary + '40' }}
          thumbColor={settings.autoBackup ? COLORS.primary : '#f4f3f4'}
        />,
        false
      )}

      {renderSettingsItem(
        'card-outline',
        'Tiền tệ',
        settings.currency,
        () => navigation.navigate('Preferences')
      )}

      {renderSettingsItem(
        'language-outline',
        'Ngôn ngữ',
        settings.language === 'vi' ? 'Tiếng Việt' : 'English',
        () => navigation.navigate('Preferences')
      )}
    </View>
  );

  const renderMainSettings = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Cài đặt chính</Text>
      
      {renderSettingsItem(
        'person-outline',
        'Thông tin cá nhân',
        'Chỉnh sửa hồ sơ của bạn',
        () => navigation.navigate('Profile')
      )}

      {renderSettingsItem(
        'settings-outline',
        'Tùy chỉnh ứng dụng',
        'Giao diện, ngôn ngữ, tiền tệ',
        () => navigation.navigate('Preferences')
      )}

      {renderSettingsItem(
        'cloud-outline',
        'Sao lưu & Phục hồi',
        'Quản lý dữ liệu của bạn',
        () => navigation.navigate('BackupRestore')
      )}

      {renderSettingsItem(
        'notifications-outline',
        'Thông báo',
        'Cài đặt nhắc nhở và thông báo',
        () => navigation.navigate('Notifications')
      )}
    </View>
  );

  const renderSupportSection = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Hỗ trợ</Text>
      
      {renderSettingsItem(
        'help-circle-outline',
        'Trợ giúp',
        'Hướng dẫn sử dụng ứng dụng',
        () => Alert.alert('Trợ giúp', 'Tính năng đang được phát triển')
      )}

      {renderSettingsItem(
        'chatbubble-outline',
        'Phản hồi',
        'Gửi ý kiến đóng góp',
        () => Alert.alert('Phản hồi', 'Cảm ơn bạn quan tâm! Tính năng sắp ra mắt.')
      )}

      {renderSettingsItem(
        'star-outline',
        'Đánh giá ứng dụng',
        'Đánh giá 5 sao cho chúng tôi',
        () => Alert.alert('Đánh giá', 'Cảm ơn sự ủng hộ của bạn!')
      )}

      {renderSettingsItem(
        'information-circle-outline',
        'Về ứng dụng',
        'Phiên bản, điều khoản sử dụng',
        () => navigation.navigate('About')
      )}
    </View>
  );

  const renderLogoutButton = () => (
    <TouchableOpacity 
      style={styles.logoutButton}
      onPress={() => {
        Alert.alert(
          'Đăng xuất',
          'Bạn có chắc chắn muốn đăng xuất?',
          [
            { text: 'Hủy', style: 'cancel' },
            { text: 'Đăng xuất', style: 'destructive', onPress: () => {
              // Handle logout logic here
              Alert.alert('Đăng xuất', 'Đã đăng xuất thành công');
            }}
          ]
        );
      }}
    >
      <Ionicons name="log-out-outline" size={22} color="#FF4444" />
      <Text style={styles.logoutText}>Đăng xuất</Text>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {renderProfileSection()}
      {renderQuickSettings()}
      {renderMainSettings()}
      {renderSupportSection()}
      {renderLogoutButton()}
      
      <View style={styles.footer}>
        <Text style={styles.footerText}>Travel Expense Manager v1.0.0</Text>
        <Text style={styles.footerCopyright}>© 2024 All rights reserved</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  avatar: {
    borderRadius: 32,
    height: 64,
    width: 64,
  },
  avatarContainer: {
    marginRight: 16,
  },
  container: {
    backgroundColor: '#f5f5f5',
    flex: 1,
  },
  defaultAvatar: {
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: 32,
    height: 64,
    justifyContent: 'center',
    width: 64,
  },
  editProfileButton: {
    padding: 8,
  },
  footer: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  footerCopyright: {
    color: '#999',
    fontSize: 12,
  },
  footerText: {
    color: '#666',
    fontSize: 14,
    marginBottom: 4,
  },
  joinDate: {
    color: '#999',
    fontSize: 12,
  },
  logoutButton: {
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    marginHorizontal: 16,
    marginVertical: 16,
    padding: 16,
  },
  logoutText: {
    color: '#FF4444',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  profileEmail: {
    color: '#666',
    fontSize: 14,
    marginBottom: 2,
  },
  profileHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    padding: 20,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    color: '#333',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  profileSection: {
    backgroundColor: '#fff',
    marginBottom: 16,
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
  settingsIcon: {
    alignItems: 'center',
    backgroundColor: COLORS.primary + '10',
    borderRadius: 20,
    height: 40,
    justifyContent: 'center',
    marginRight: 12,
    width: 40,
  },
  settingsItem: {
    alignItems: 'center',
    borderBottomColor: '#f8f8f8',
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  settingsItemLeft: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
  },
  settingsItemRight: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  settingsSubtitle: {
    color: '#666',
    fontSize: 12,
  },
  settingsTextContainer: {
    flex: 1,
  },
  settingsTitle: {
    color: '#333',
    fontSize: 16,
    marginBottom: 2,
  },
});

export default SettingsHomeScreen;