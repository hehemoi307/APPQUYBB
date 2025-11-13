import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  Image,
  Modal,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { ImageService, ImageAsset } from '../services/imageService';
import ThemeSwitcher from '../components/ThemeSwitcher';

interface SettingItem {
  id: string;
  title: string;
  subtitle?: string;
  icon: string;
  type: 'toggle' | 'navigation' | 'action';
  value?: boolean;
  color?: string;
  onPress?: () => void;
}

const SettingsScreen: React.FC = () => {
  const { user, isAuthenticated, login, logout, updateUser, isAdmin } = useAuth();
  
  const [settings, setSettings] = useState({
    notifications: true,
    darkMode: false,
    autoBackup: true,
    locationServices: true,
    biometrics: false,
  });

  const [loginModalVisible, setLoginModalVisible] = useState(false);
  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const [loginForm, setLoginForm] = useState({
    username: '',
    password: '',
  });
  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
  });

  const updateSetting = (key: keyof typeof settings, value: boolean) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleLogin = async () => {
    if (!loginForm.username || !loginForm.password) {
      Alert.alert('Lỗi', 'Vui lòng nhập đầy đủ thông tin');
      return;
    }

    const result = await login(loginForm.username, loginForm.password);
    if (result.success) {
      setLoginModalVisible(false);
      setLoginForm({ username: '', password: '' });
      Alert.alert('Thành công', 'Đăng nhập thành công!');
    } else {
      Alert.alert('Lỗi', result.error || 'Đăng nhập thất bại');
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Đăng xuất',
      'Bạn có chắc chắn muốn đăng xuất?',
      [
        { text: 'Hủy', style: 'cancel' },
        { 
          text: 'Đăng xuất', 
          style: 'destructive',
          onPress: async () => {
            await logout();
            Alert.alert('Thông báo', 'Đã đăng xuất thành công');
          }
        }
      ]
    );
  };

  const handleUpdateProfile = async () => {
    const result = await updateUser({
      fullName: profileForm.fullName,
      email: profileForm.email,
    });

    if (result.success) {
      setProfileModalVisible(false);
      Alert.alert('Thành công', 'Cập nhật thông tin thành công!');
    } else {
      Alert.alert('Lỗi', result.error || 'Cập nhật thất bại');
    }
  };

  const handleChangeAvatar = () => {
    ImageService.showImagePickerOptions(
      async () => {
        const image = await ImageService.takePhoto();
        if (image) {
          await updateUser({ avatar: image.uri });
          Alert.alert('Thành công', 'Cập nhật ảnh đại diện thành công!');
        }
      },
      async () => {
        const image = await ImageService.pickImage();
        if (image) {
          await updateUser({ avatar: image.uri });
          Alert.alert('Thành công', 'Cập nhật ảnh đại diện thành công!');
        }
      }
    );
  };

  const getAccountSection = () => {
    if (!isAuthenticated) {
      return {
        title: 'Tài khoản',
        items: [
          {
            id: 'login',
            title: 'Đăng nhập',
            subtitle: 'Đăng nhập để sử dụng đầy đủ tính năng',
            icon: 'log-in-outline',
            type: 'action' as const,
            color: '#4CAF50',
            onPress: () => setLoginModalVisible(true)
          },
        ]
      };
    }

    return {
      title: 'Tài khoản',
      items: [
        {
          id: 'profile',
          title: 'Thông tin cá nhân',
          subtitle: `${user?.fullName || user?.username} (${user?.role === 'admin' ? 'Quản trị viên' : 'Người dùng'})`,
          icon: 'person-outline',
          type: 'navigation' as const,
          color: '#2196F3',
          onPress: () => setProfileModalVisible(true)
        },
        {
          id: 'avatar',
          title: 'Ảnh đại diện',
          subtitle: 'Thay đổi ảnh đại diện của bạn',
          icon: 'camera-outline',
          type: 'action' as const,
          color: '#FF9800',
          onPress: handleChangeAvatar
        },
        {
          id: 'logout',
          title: 'Đăng xuất',
          subtitle: 'Thoát khỏi tài khoản hiện tại',
          icon: 'log-out-outline',
          type: 'action' as const,
          color: '#F44336',
          onPress: handleLogout
        },
      ]
    };
  };

  const settingSections = [
    getAccountSection(),
    {
      title: 'Bảo mật',
      items: [
        {
          id: 'security',
          title: 'Bảo mật',
          subtitle: 'Mật khẩu và xác thực hai yếu tố',
          icon: 'shield-checkmark-outline',
          type: 'navigation' as const,
          color: '#4CAF50',
          onPress: () => Alert.alert('Bảo mật', 'Chức năng đang phát triển')
        }
      ]
    },
    {
      title: 'Ứng dụng',
      items: [
        {
          id: 'notifications',
          title: 'Thông báo',
          subtitle: 'Nhận thông báo về chuyến đi và chi tiêu',
          icon: 'notifications-outline',
          type: 'toggle' as const,
          value: settings.notifications,
          color: '#FF9800'
        },
        {
          id: 'darkMode',
          title: 'Chế độ tối',
          subtitle: 'Sử dụng giao diện tối',
          icon: 'moon-outline',
          type: 'toggle' as const,
          value: settings.darkMode,
          color: '#9C27B0'
        },
        {
          id: 'locationServices',
          title: 'Dịch vụ vị trí',
          subtitle: 'Cho phép ứng dụng truy cập vị trí',
          icon: 'location-outline',
          type: 'toggle' as const,
          value: settings.locationServices,
          color: '#E91E63'
        },
        {
          id: 'biometrics',
          title: 'Xác thực sinh trắc học',
          subtitle: 'Mở khóa bằng vân tay hoặc Face ID',
          icon: 'finger-print-outline',
          type: 'toggle' as const,
          value: settings.biometrics,
          color: '#795548'
        }
      ]
    },
    {
      title: 'Dữ liệu',
      items: [
        {
          id: 'autoBackup',
          title: 'Sao lưu tự động',
          subtitle: 'Tự động sao lưu dữ liệu lên cloud',
          icon: 'cloud-upload-outline',
          type: 'toggle' as const,
          value: settings.autoBackup,
          color: '#2196F3'
        },
        {
          id: 'export',
          title: 'Xuất dữ liệu',
          subtitle: 'Tải xuống dữ liệu cá nhân',
          icon: 'download-outline',
          type: 'navigation' as const,
          color: '#607D8B',
          onPress: () => Alert.alert('Xuất dữ liệu', 'Dữ liệu sẽ được xuất dưới dạng JSON')
        },
        {
          id: 'clear',
          title: 'Xóa dữ liệu',
          subtitle: 'Xóa toàn bộ dữ liệu cục bộ',
          icon: 'trash-outline',
          type: 'action' as const,
          color: '#F44336',
          onPress: () => {
            Alert.alert(
              'Xác nhận xóa',
              'Bạn có chắc chắn muốn xóa toàn bộ dữ liệu? Hành động này không thể hoàn tác.',
              [
                { text: 'Hủy', style: 'cancel' },
                { text: 'Xóa', style: 'destructive', onPress: () => Alert.alert('Đã xóa', 'Toàn bộ dữ liệu đã được xóa') }
              ]
            );
          }
        }
      ]
    },
    {
      title: 'Hỗ trợ',
      items: [
        {
          id: 'help',
          title: 'Trợ giúp',
          subtitle: 'FAQ và hướng dẫn sử dụng',
          icon: 'help-circle-outline',
          type: 'navigation' as const,
          color: '#00BCD4',
          onPress: () => Alert.alert('Trợ giúp', 'Trang trợ giúp sẽ được mở')
        },
        {
          id: 'feedback',
          title: 'Góp ý',
          subtitle: 'Gửi phản hồi về ứng dụng',
          icon: 'chatbubble-outline',
          type: 'navigation' as const,
          color: '#FF5722',
          onPress: () => Alert.alert('Góp ý', 'Cảm ơn bạn đã quan tâm! Tính năng đang phát triển')
        },
        {
          id: 'about',
          title: 'Về ứng dụng',
          subtitle: 'Phiên bản 1.0.0',
          icon: 'information-circle-outline',
          type: 'navigation' as const,
          color: '#9E9E9E',
          onPress: () => Alert.alert(
            'Travel Manager',
            'Phiên bản: 1.0.0\nPhát triển bởi: Your Team\n\nỨng dụng quản lý chuyến du lịch toàn diện với tính năng lập kế hoạch, theo dõi chi tiêu và khám phá địa điểm.'
          )
        }
      ]
    }
  ];

  const renderSettingItem = (item: SettingItem) => {
    return (
      <TouchableOpacity
        key={item.id}
        style={styles.settingItem}
        onPress={item.onPress}
        disabled={item.type === 'toggle'}
      >
        <View style={styles.settingItemLeft}>
          <View style={[styles.settingIcon, { backgroundColor: item.color || '#ccc' }]}>
            <Ionicons name={item.icon as any} size={20} color="white" />
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>{item.title}</Text>
            {item.subtitle && (
              <Text style={styles.settingSubtitle}>{item.subtitle}</Text>
            )}
          </View>
        </View>
        
        <View style={styles.settingRight}>
          {item.type === 'toggle' && (
            <Switch
              value={item.value || false}
              onValueChange={(value) => updateSetting(item.id as keyof typeof settings, value)}
              trackColor={{ false: '#767577', true: item.color || '#2196F3' }}
              thumbColor={item.value ? '#fff' : '#f4f3f4'}
            />
          )}
          {item.type === 'navigation' && (
            <Ionicons name="chevron-forward" size={20} color="#ccc" />
          )}
          {item.type === 'action' && (
            <Ionicons name="chevron-forward" size={20} color="#ccc" />
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Cài đặt</Text>
      </View>

      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.profileCard}>
          <View style={styles.profileInfo}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={32} color="#fff" />
            </View>
            <View style={styles.profileText}>
              <Text style={styles.profileName}>Người dùng</Text>
              <Text style={styles.profileEmail}>user@example.com</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.editProfileButton}>
            <Ionicons name="pencil" size={16} color="#2196F3" />
          </TouchableOpacity>
        </View>

        {/* Theme Switcher */}
        <ThemeSwitcher style={{ marginHorizontal: 16, marginBottom: 16 }} />

        {settingSections.map((section, index) => (
          <View key={index} style={styles.settingSection}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={styles.sectionContent}>
              {section.items.map(renderSettingItem)}
            </View>
          </View>
        ))}

        <View style={styles.footer}>
          <Text style={styles.footerText}>Travel Manager v1.0.0</Text>
          <Text style={styles.footerSubText}>© 2025 Your Company. All rights reserved.</Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  avatar: {
    alignItems: 'center',
    backgroundColor: '#2196F3',
    borderRadius: 30,
    height: 60,
    justifyContent: 'center',
    width: 60,
  },
  container: {
    backgroundColor: '#f5f5f5',
    flex: 1,
  },
  editProfileButton: {
    padding: 8,
  },
  footer: {
    alignItems: 'center',
    gap: 8,
    padding: 40,
  },
  footerSubText: {
    color: '#999',
    fontSize: 12,
    textAlign: 'center',
  },
  footerText: {
    color: '#666',
    fontSize: 14,
    fontWeight: '500',
  },
  header: {
    backgroundColor: 'white',
    borderBottomColor: '#e0e0e0',
    borderBottomWidth: 1,
    padding: 20,
  },
  headerTitle: {
    color: '#333',
    fontSize: 24,
    fontWeight: 'bold',
  },
  profileCard: {
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    elevation: 3,
    flexDirection: 'row',
    justifyContent: 'space-between',
    margin: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  profileEmail: {
    color: '#666',
    fontSize: 14,
  },
  profileInfo: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 16,
  },
  profileName: {
    color: '#333',
    fontSize: 18,
    fontWeight: 'bold',
  },
  profileText: {
    gap: 4,
  },
  scrollContainer: {
    flex: 1,
  },
  sectionContent: {
    backgroundColor: 'white',
    borderRadius: 12,
    elevation: 2,
    marginHorizontal: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  sectionTitle: {
    color: '#333',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    marginLeft: 20,
    textTransform: 'uppercase',
  },
  settingIcon: {
    alignItems: 'center',
    borderRadius: 20,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  settingItem: {
    alignItems: 'center',
    borderBottomColor: '#f0f0f0',
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
  },
  settingItemLeft: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
    gap: 16,
  },
  settingRight: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingSection: {
    marginBottom: 24,
  },
  settingSubtitle: {
    color: '#666',
    fontSize: 12,
  },
  settingText: {
    flex: 1,
  },
  settingTitle: {
    color: '#333',
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 2,
  },
});

export default SettingsScreen;