import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { SettingsStackParamList } from '../../types';
import { COLORS } from '../../utils/constants';

type Props = {
  navigation: StackNavigationProp<SettingsStackParamList, 'Profile'>;
};

interface UserProfile {
  name: string;
  email: string;
  phone: string;
  bio: string;
  avatar?: string;
  joinDate: string;
  location: string;
  occupation: string;
}

const ProfileScreen: React.FC<Props> = ({ navigation }) => {
  const [profile, setProfile] = useState<UserProfile>({
    name: '',
    email: '',
    phone: '',
    bio: '',
    joinDate: new Date().toLocaleDateString('vi-VN'),
    location: '',
    occupation: '',
  });

  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const profileData = await AsyncStorage.getItem('user_profile');
      if (profileData) {
        const parsed = JSON.parse(profileData);
        setProfile(parsed);
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    }
  };

  const saveProfile = async () => {
    if (!profile.name.trim()) {
      Alert.alert('Lỗi', 'Tên không được để trống');
      return;
    }

    if (!profile.email.trim()) {
      Alert.alert('Lỗi', 'Email không được để trống');
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(profile.email)) {
      Alert.alert('Lỗi', 'Email không hợp lệ');
      return;
    }

    try {
      setLoading(true);
      await AsyncStorage.setItem('user_profile', JSON.stringify(profile));
      setIsEditing(false);
      Alert.alert('Thành công', 'Đã cập nhật thông tin cá nhân');
    } catch (error) {
      console.error('Error saving profile:', error);
      Alert.alert('Lỗi', 'Không thể lưu thông tin. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarChange = () => {
    Alert.alert(
      'Thay đổi ảnh đại diện',
      'Chọn nguồn ảnh',
      [
        { text: 'Hủy', style: 'cancel' },
        { text: 'Thư viện ảnh', onPress: () => {
          Alert.alert('Thông báo', 'Tính năng sắp được cập nhật');
        }},
        { text: 'Chụp ảnh', onPress: () => {
          Alert.alert('Thông báo', 'Tính năng sắp được cập nhật');
        }},
      ]
    );
  };

  const renderAvatarSection = () => (
    <View style={styles.avatarSection}>
      <TouchableOpacity onPress={handleAvatarChange} disabled={!isEditing}>
        <View style={styles.avatarContainer}>
          {profile.avatar ? (
            <Image source={{ uri: profile.avatar }} style={styles.avatar} />
          ) : (
            <View style={styles.defaultAvatar}>
              <Ionicons name="person" size={40} color="#fff" />
            </View>
          )}
          {isEditing && (
            <View style={styles.avatarEditOverlay}>
              <Ionicons name="camera" size={24} color="#fff" />
            </View>
          )}
        </View>
      </TouchableOpacity>
      <Text style={styles.avatarLabel}>
        {isEditing ? 'Nhấn để thay đổi ảnh' : 'Ảnh đại diện'}
      </Text>
    </View>
  );

  const renderFormField = (
    label: string,
    value: string,
    onChangeText: (text: string) => void,
    placeholder?: string,
    multiline?: boolean,
    keyboardType?: 'default' | 'email-address' | 'phone-pad'
  ) => (
    <View style={styles.formField}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={[styles.input, multiline && styles.textArea]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        editable={isEditing}
        multiline={multiline}
        numberOfLines={multiline ? 3 : 1}
        textAlignVertical={multiline ? 'top' : 'center'}
        keyboardType={keyboardType}
      />
    </View>
  );

  const renderStatsCard = () => (
    <View style={styles.statsCard}>
      <Text style={styles.statsTitle}>Thống kê hoạt động</Text>
      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Ionicons name="airplane" size={24} color={COLORS.primary} />
          <Text style={styles.statNumber}>0</Text>
          <Text style={styles.statLabel}>Chuyến đi</Text>
        </View>
        <View style={styles.statItem}>
          <Ionicons name="location" size={24} color={COLORS.success} />
          <Text style={styles.statNumber}>0</Text>
          <Text style={styles.statLabel}>Địa điểm</Text>
        </View>
        <View style={styles.statItem}>
          <Ionicons name="card" size={24} color={COLORS.warning} />
          <Text style={styles.statNumber}>0₫</Text>
          <Text style={styles.statLabel}>Chi tiêu</Text>
        </View>
      </View>
    </View>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {renderAvatarSection()}
      
      <View style={styles.formContainer}>
        <View style={styles.formHeader}>
          <Text style={styles.formTitle}>Thông tin cá nhân</Text>
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => {
              if (isEditing) {
                saveProfile();
              } else {
                setIsEditing(true);
              }
            }}
            disabled={loading}
          >
            <Ionicons 
              name={isEditing ? 'checkmark' : 'pencil'} 
              size={20} 
              color={isEditing ? COLORS.success : COLORS.primary} 
            />
            <Text style={[
              styles.editButtonText,
              { color: isEditing ? COLORS.success : COLORS.primary }
            ]}>
              {loading ? 'Đang lưu...' : isEditing ? 'Lưu' : 'Chỉnh sửa'}
            </Text>
          </TouchableOpacity>
        </View>

        {renderFormField(
          'Họ và tên *',
          profile.name,
          (text) => setProfile(prev => ({ ...prev, name: text })),
          'Nhập họ và tên của bạn'
        )}

        {renderFormField(
          'Email *',
          profile.email,
          (text) => setProfile(prev => ({ ...prev, email: text })),
          'example@email.com',
          false,
          'email-address'
        )}

        {renderFormField(
          'Số điện thoại',
          profile.phone,
          (text) => setProfile(prev => ({ ...prev, phone: text })),
          '0123456789',
          false,
          'phone-pad'
        )}

        {renderFormField(
          'Nghề nghiệp',
          profile.occupation,
          (text) => setProfile(prev => ({ ...prev, occupation: text })),
          'Ví dụ: Kỹ sư phần mềm'
        )}

        {renderFormField(
          'Địa chỉ',
          profile.location,
          (text) => setProfile(prev => ({ ...prev, location: text })),
          'Thành phố, Quốc gia'
        )}

        {renderFormField(
          'Giới thiệu bản thân',
          profile.bio,
          (text) => setProfile(prev => ({ ...prev, bio: text })),
          'Kể một chút về bản thân bạn...',
          true
        )}

        <View style={styles.formField}>
          <Text style={styles.fieldLabel}>Ngày tham gia</Text>
          <Text style={styles.joinDateText}>{profile.joinDate}</Text>
        </View>
      </View>

      {renderStatsCard()}

      {isEditing && (
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => {
            setIsEditing(false);
            loadProfile(); // Reload original data
          }}
        >
          <Text style={styles.cancelButtonText}>Hủy thay đổi</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  avatar: {
    borderColor: COLORS.primary,
    borderRadius: 50,
    borderWidth: 3,
    height: 100,
    width: 100,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatarEditOverlay: {
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    borderColor: '#fff',
    borderRadius: 16,
    borderWidth: 2,
    bottom: 0,
    height: 32,
    justifyContent: 'center',
    position: 'absolute',
    right: 0,
    width: 32,
  },
  avatarLabel: {
    color: '#666',
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  avatarSection: {
    alignItems: 'center',
    backgroundColor: '#fff',
    marginBottom: 16,
    paddingVertical: 24,
  },
  cancelButton: {
    alignItems: 'center',
    backgroundColor: '#fff',
    borderColor: '#e0e0e0',
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 20,
    marginHorizontal: 16,
    padding: 16,
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
  },
  container: {
    backgroundColor: '#f5f5f5',
    flex: 1,
  },
  defaultAvatar: {
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
    borderRadius: 50,
    borderWidth: 3,
    height: 100,
    justifyContent: 'center',
    width: 100,
  },
  editButton: {
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 6,
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  editButtonText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
  fieldLabel: {
    color: '#333',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
  },
  formContainer: {
    backgroundColor: '#fff',
    marginBottom: 16,
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  formField: {
    marginBottom: 16,
  },
  formHeader: {
    alignItems: 'center',
    borderBottomColor: '#f0f0f0',
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    paddingBottom: 12,
  },
  formTitle: {
    color: '#333',
    fontSize: 18,
    fontWeight: '600',
  },
  input: {
    backgroundColor: '#fff',
    borderColor: '#e0e0e0',
    borderRadius: 8,
    borderWidth: 1,
    fontSize: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  joinDateText: {
    color: '#666',
    fontSize: 16,
    paddingVertical: 10,
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    color: '#666',
    fontSize: 12,
    marginTop: 4,
  },
  statNumber: {
    color: '#333',
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 8,
  },
  statsCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 16,
    marginHorizontal: 16,
    padding: 20,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statsTitle: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 16,
    textAlign: 'center',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
});

export default ProfileScreen;