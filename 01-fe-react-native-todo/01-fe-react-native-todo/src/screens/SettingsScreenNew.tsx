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
import { ImageService } from '../services/imageService';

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
  const { 
    user, 
    isAuthenticated, 
    login, 
    register, 
    logout, 
    updateUser, 
    isSuperAdmin, 
    isAdmin, 
    isManager, 
    canManageUsers, 
    canModifySettings 
  } = useAuth();
  
  const [settings, setSettings] = useState({
    notifications: true,
    darkMode: false,
    autoBackup: true,
    locationServices: true,
    biometrics: false,
  });

  const [loginModalVisible, setLoginModalVisible] = useState(false);
  const [registerModalVisible, setRegisterModalVisible] = useState(false);
  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const [loginForm, setLoginForm] = useState({
    username: '',
    password: '',
  });
  const [registerForm, setRegisterForm] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    fullName: '',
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
      // success toast
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const Toast = require('react-native-toast-message').default;
      Toast.show({ type: 'success', text1: 'Đăng nhập', text2: 'Đăng nhập thành công' });
    } else {
      Alert.alert('Lỗi', result.error || 'Đăng nhập thất bại');
    }
  };

  const handleRegister = async () => {
    if (!registerForm.username || !registerForm.email || !registerForm.password || !registerForm.fullName) {
      Alert.alert('Lỗi', 'Vui lòng điền đầy đủ thông tin');
      return;
    }

    if (registerForm.password !== registerForm.confirmPassword) {
      Alert.alert('Lỗi', 'Mật khẩu xác nhận không khớp');
      return;
    }

    const result = await register({
      username: registerForm.username,
      email: registerForm.email,
      password: registerForm.password,
      fullName: registerForm.fullName,
    });

    if (result.success) {
      setRegisterModalVisible(false);
      setRegisterForm({ username: '', email: '', password: '', confirmPassword: '', fullName: '' });
      // success toast
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const Toast = require('react-native-toast-message').default;
      Toast.show({ type: 'success', text1: 'Đăng ký', text2: 'Đăng ký thành công! Bạn đã được tự động đăng nhập.' });
    } else {
      Alert.alert('Lỗi', result.error || 'Đăng ký thất bại');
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
      const Toast = require('react-native-toast-message').default;
      Toast.show({ type: 'success', text1: 'Cập nhật', text2: 'Cập nhật thông tin thành công!' });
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

  const getRoleDisplayName = (role?: string) => {
    const roleNames = {
      'super_admin': 'Quản trị viên tối cao',
      'admin': 'Quản trị viên',
      'manager': 'Quản lý',
      'user': 'Người dùng',
      'guest': 'Khách'
    };
    return roleNames[role as keyof typeof roleNames] || 'Không xác định';
  };

  const getRoleColor = (role?: string) => {
    const roleColors = {
      'super_admin': '#E91E63',
      'admin': '#F44336',
      'manager': '#FF9800',
      'user': '#2196F3',
      'guest': '#9E9E9E'
    };
    return roleColors[role as keyof typeof roleColors] || '#9E9E9E';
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
          {
            id: 'register',
            title: 'Đăng ký',
            subtitle: 'Tạo tài khoản mới miễn phí',
            icon: 'person-add-outline',
            type: 'action' as const,
            color: '#2196F3',
            onPress: () => setRegisterModalVisible(true)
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
          subtitle: `${user?.fullName || user?.username} (${getRoleDisplayName(user?.role)})`,
          icon: 'person-outline',
          type: 'navigation' as const,
          color: getRoleColor(user?.role),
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

  const getAdminSection = () => {
    const items = [];
    
    // Check sync functions instead of async
    if (isAdmin() || isSuperAdmin()) {
      items.push({
        id: 'manage_users',
        title: 'Quản lý người dùng',
        subtitle: 'Xem, tạo, sửa, xóa người dùng',
        icon: 'people-outline',
        type: 'navigation' as const,
        color: '#E91E63',
        onPress: () => Alert.alert('Quản lý người dùng', 'Tính năng đang phát triển')
      });

      items.push({
        id: 'system_settings',
        title: 'Cài đặt hệ thống',
        subtitle: 'Cấu hình ứng dụng và quyền hạn',
        icon: 'settings-outline',
        type: 'navigation' as const,
        color: '#FF5722',
        onPress: () => Alert.alert('Cài đặt hệ thống', 'Tính năng đang phát triển')
      });
    }

    return items.length > 0 ? {
      title: 'Quản trị',
      items
    } : null;
  };

  const settingSections = [
    getAccountSection(),
    getAdminSection(),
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
      ]
    },
    {
      title: 'Bảo mật',
      items: [
        {
          id: 'biometrics',
          title: 'Xác thực sinh trắc học',
          subtitle: 'Mở khóa bằng vân tay hoặc Face ID',
          icon: 'finger-print-outline',
          type: 'toggle' as const,
          value: settings.biometrics,
          color: '#4CAF50'
        },
        {
          id: 'autoBackup',
          title: 'Sao lưu tự động',
          subtitle: 'Tự động sao lưu dữ liệu của bạn',
          icon: 'cloud-upload-outline',
          type: 'toggle' as const,
          value: settings.autoBackup,
          color: '#2196F3'
        },
      ]
    },
    {
      title: 'Hỗ trợ',
      items: [
        {
          id: 'help',
          title: 'Trợ giúp',
          subtitle: 'Hướng dẫn sử dụng và FAQ',
          icon: 'help-circle-outline',
          type: 'navigation' as const,
          color: '#2196F3',
          onPress: () => Alert.alert('Trợ giúp', 'Chức năng đang phát triển')
        },
        {
          id: 'about',
          title: 'Về ứng dụng',
          subtitle: 'Phiên bản 1.0.0',
          icon: 'information-circle-outline',
          type: 'navigation' as const,
          color: '#9E9E9E',
          onPress: () => Alert.alert('Về ứng dụng', 'Travel App v1.0.0\nXây dựng bởi React Native')
        },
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
          <View style={[styles.iconContainer, { backgroundColor: item.color + '20' }]}>
            <Ionicons name={item.icon as any} size={24} color={item.color} />
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>{item.title}</Text>
            {item.subtitle && (
              <Text style={styles.settingSubtitle}>{item.subtitle}</Text>
            )}
          </View>
        </View>

        <View style={styles.settingItemRight}>
          {item.type === 'toggle' ? (
            <Switch
              value={item.value}
              onValueChange={(value) => updateSetting(item.id as keyof typeof settings, value)}
              trackColor={{ false: '#767577', true: item.color + '80' }}
              thumbColor={item.value ? item.color : '#f4f3f4'}
            />
          ) : (
            <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />
          )}
        </View>
      </TouchableOpacity>
    );
  };



  const renderUserAvatar = () => {
    const avatarContent = user?.avatar ? (
      <Image source={{ uri: user.avatar }} style={styles.avatar} />
    ) : (
      <View style={styles.avatarPlaceholder}>
        <Ionicons name="person" size={40} color="#999" />
      </View>
    );

    return (
      <TouchableOpacity onPress={handleChangeAvatar} style={styles.avatarContainer}>
        {avatarContent}
        <View style={styles.avatarEditOverlay}>
          <Ionicons name="camera" size={16} color="#fff" />
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* User Profile Header */}
      {isAuthenticated && (
        <View style={styles.profileHeader}>
          <TouchableOpacity onPress={handleChangeAvatar}>
            {renderUserAvatar()}
            <View style={styles.cameraIconOverlay}>
              <Ionicons name="camera" size={16} color="#fff" />
            </View>
          </TouchableOpacity>
          <View style={styles.profileInfo}>
            <Text style={styles.userName}>{user?.fullName || user?.username}</Text>
            <View style={styles.roleContainer}>
              <Ionicons 
                name={
                  user?.role === 'super_admin' ? 'shield' :
                  user?.role === 'admin' ? 'shield-checkmark' :
                  user?.role === 'manager' ? 'briefcase' : 'person'
                } 
                size={16} 
                color={getRoleColor(user?.role)} 
              />
              <Text style={[styles.userRole, { 
                color: getRoleColor(user?.role)
              }]}>
                {getRoleDisplayName(user?.role)}
              </Text>
            </View>
          </View>
        </View>
      )}

      {/* Settings Sections */}
      {settingSections.filter(Boolean).map((section, sectionIndex) => (
        <View key={sectionIndex} style={styles.section}>
          <Text style={styles.sectionTitle}>{section!.title}</Text>
          <View style={styles.sectionContent}>
            {section!.items.map((item) => renderSettingItem(item))}
          </View>
        </View>
      ))}

      {/* Login Modal */}
      <Modal
        visible={loginModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setLoginModalVisible(false)}>
              <Ionicons name="close" size={24} color="#333" />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Đăng nhập</Text>
            <View style={{ width: 24 }} />
          </View>

          <View style={styles.modalContent}>
            <Text style={styles.loginDescription}>
              Đăng nhập để truy cập đầy đủ tính năng của ứng dụng
            </Text>
            
            <Text style={styles.demoCredentials}>
              Demo: superadmin/super123, admin/admin123, manager/manager123, user1/user123
            </Text>

            <View style={styles.inputContainer}>
              <Ionicons name="person-outline" size={20} color="#999" />
              <TextInput
                style={styles.textInput}
                placeholder="Tên đăng nhập"
                value={loginForm.username}
                onChangeText={(text) => setLoginForm(prev => ({ ...prev, username: text }))}
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputContainer}>
              <Ionicons name="lock-closed-outline" size={20} color="#999" />
              <TextInput
                style={styles.textInput}
                placeholder="Mật khẩu"
                value={loginForm.password}
                onChangeText={(text) => setLoginForm(prev => ({ ...prev, password: text }))}
                secureTextEntry
              />
            </View>

            <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
              <Text style={styles.loginButtonText}>Đăng nhập</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.switchAuthButton} 
              onPress={() => {
                setLoginModalVisible(false);
                setRegisterModalVisible(true);
              }}
            >
              <Text style={styles.switchAuthText}>Chưa có tài khoản? Đăng ký ngay</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Register Modal */}
      <Modal
        visible={registerModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setRegisterModalVisible(false)}>
              <Ionicons name="close" size={24} color="#333" />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Đăng ký</Text>
            <View style={{ width: 24 }} />
          </View>

          <View style={styles.modalContent}>
            <Text style={styles.loginDescription}>
              Tạo tài khoản mới để sử dụng ứng dụng
            </Text>

            <View style={styles.inputContainer}>
              <Ionicons name="person-outline" size={20} color="#999" />
              <TextInput
                style={styles.textInput}
                placeholder="Họ và tên"
                value={registerForm.fullName}
                onChangeText={(text) => setRegisterForm(prev => ({ ...prev, fullName: text }))}
              />
            </View>

            <View style={styles.inputContainer}>
              <Ionicons name="at-outline" size={20} color="#999" />
              <TextInput
                style={styles.textInput}
                placeholder="Tên đăng nhập"
                value={registerForm.username}
                onChangeText={(text) => setRegisterForm(prev => ({ ...prev, username: text }))}
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputContainer}>
              <Ionicons name="mail-outline" size={20} color="#999" />
              <TextInput
                style={styles.textInput}
                placeholder="Email"
                value={registerForm.email}
                onChangeText={(text) => setRegisterForm(prev => ({ ...prev, email: text }))}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputContainer}>
              <Ionicons name="lock-closed-outline" size={20} color="#999" />
              <TextInput
                style={styles.textInput}
                placeholder="Mật khẩu"
                value={registerForm.password}
                onChangeText={(text) => setRegisterForm(prev => ({ ...prev, password: text }))}
                secureTextEntry
              />
            </View>

            <View style={styles.inputContainer}>
              <Ionicons name="lock-closed-outline" size={20} color="#999" />
              <TextInput
                style={styles.textInput}
                placeholder="Xác nhận mật khẩu"
                value={registerForm.confirmPassword}
                onChangeText={(text) => setRegisterForm(prev => ({ ...prev, confirmPassword: text }))}
                secureTextEntry
              />
            </View>

            <TouchableOpacity style={styles.loginButton} onPress={handleRegister}>
              <Text style={styles.loginButtonText}>Đăng ký</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.switchAuthButton} 
              onPress={() => {
                setRegisterModalVisible(false);
                setLoginModalVisible(true);
              }}
            >
              <Text style={styles.switchAuthText}>Đã có tài khoản? Đăng nhập</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Profile Modal */}
      <Modal
        visible={profileModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setProfileModalVisible(false)}>
              <Ionicons name="close" size={24} color="#333" />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Thông tin cá nhân</Text>
            <TouchableOpacity onPress={handleUpdateProfile}>
              <Text style={styles.saveButton}>Lưu</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.modalContent}>
            <View style={styles.inputContainer}>
              <Ionicons name="person-outline" size={20} color="#999" />
              <TextInput
                style={styles.textInput}
                placeholder="Họ và tên"
                value={profileForm.fullName}
                onChangeText={(text) => setProfileForm(prev => ({ ...prev, fullName: text }))}
              />
            </View>

            <View style={styles.inputContainer}>
              <Ionicons name="mail-outline" size={20} color="#999" />
              <TextInput
                style={styles.textInput}
                placeholder="Email"
                value={profileForm.email}
                onChangeText={(text) => setProfileForm(prev => ({ ...prev, email: text }))}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.readOnlyContainer}>
              <Text style={styles.readOnlyLabel}>Tên đăng nhập</Text>
              <Text style={styles.readOnlyValue}>{user?.username}</Text>
            </View>

            <View style={styles.readOnlyContainer}>
              <Text style={styles.readOnlyLabel}>Vai trò</Text>
              <Text style={styles.readOnlyValue}>
                {user?.role === 'admin' ? 'Quản trị viên' : 'Người dùng'}
              </Text>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  avatar: {
    borderRadius: 30,
    height: 60,
    width: 60,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatarEditOverlay: {
    alignItems: 'center',
    backgroundColor: '#2196F3',
    borderColor: '#fff',
    borderRadius: 12,
    borderWidth: 2,
    bottom: -2,
    height: 24,
    justifyContent: 'center',
    position: 'absolute',
    right: -2,
    width: 24,
  },
  avatarPlaceholder: {
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 30,
    height: 60,
    justifyContent: 'center',
    width: 60,
  },
  cameraIconOverlay: {
    alignItems: 'center',
    backgroundColor: '#2196F3',
    borderColor: '#fff',
    borderRadius: 12,
    borderWidth: 2,
    bottom: 0,
    height: 24,
    justifyContent: 'center',
    position: 'absolute',
    right: 0,
    width: 24,
  },
  container: {
    backgroundColor: '#f5f5f5',
    flex: 1,
  },
  contentContainer: {
    paddingBottom: 30,
  },
  demoCredentials: {
    color: '#FF9800',
    fontSize: 14,
    fontStyle: 'italic',
    marginBottom: 30,
    textAlign: 'center',
  },
  iconContainer: {
    alignItems: 'center',
    borderRadius: 8,
    height: 40,
    justifyContent: 'center',
    marginRight: 12,
    width: 40,
  },
  inputContainer: {
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
    borderRadius: 8,
    flexDirection: 'row',
    marginBottom: 15,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  loginButton: {
    alignItems: 'center',
    backgroundColor: '#2196F3',
    borderRadius: 8,
    marginTop: 10,
    paddingVertical: 15,
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loginDescription: {
    color: '#666',
    fontSize: 16,
    marginBottom: 10,
    textAlign: 'center',
  },
  modalContainer: {
    backgroundColor: '#fff',
    flex: 1,
  },
  modalContent: {
    padding: 20,
  },
  modalHeader: {
    alignItems: 'center',
    borderBottomColor: '#E5E5EA',
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  modalTitle: {
    color: '#333',
    fontSize: 18,
    fontWeight: 'bold',
  },
  profileHeader: {
    alignItems: 'center',
    backgroundColor: '#fff',
    flexDirection: 'row',
    marginBottom: 20,
    padding: 20,
  },
  profileInfo: {
    flex: 1,
    marginLeft: 15,
  },
  readOnlyContainer: {
    borderBottomColor: '#E5E5EA',
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingVertical: 15,
  },
  readOnlyLabel: {
    color: '#8E8E93',
    fontSize: 14,
    marginBottom: 4,
  },
  readOnlyValue: {
    color: '#333',
    fontSize: 16,
    fontWeight: '500',
  },
  roleContainer: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  saveButton: {
    color: '#2196F3',
    fontSize: 16,
    fontWeight: '600',
  },
  section: {
    marginBottom: 20,
  },
  sectionContent: {
    backgroundColor: '#fff',
  },
  sectionTitle: {
    color: '#8E8E93',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    marginLeft: 20,
    textTransform: 'uppercase',
  },
  settingItem: {
    alignItems: 'center',
    borderBottomColor: '#E5E5EA',
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  settingItemLeft: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
  },
  settingItemRight: {
    marginLeft: 12,
  },
  settingSubtitle: {
    color: '#8E8E93',
    fontSize: 13,
    marginTop: 2,
  },
  settingText: {
    flex: 1,
  },
  settingTitle: {
    color: '#333',
    fontSize: 16,
    fontWeight: '500',
  },
  switchAuthButton: {
    alignItems: 'center',
    marginTop: 20,
  },
  switchAuthText: {
    color: '#2196F3',
    fontSize: 14,
  },
  textInput: {
    color: '#333',
    flex: 1,
    fontSize: 16,
    marginLeft: 8,
  },
  userName: {
    color: '#333',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  userRole: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 4,
  },
});

export default SettingsScreen;