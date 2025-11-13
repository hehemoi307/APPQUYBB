import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';

import { SettingsStackParamList } from '../../types';
import { COLORS } from '../../utils/constants';

type Props = {
  navigation: StackNavigationProp<SettingsStackParamList, 'About'>;
};

const AboutScreen: React.FC<Props> = ({ navigation }) => {
  const APP_VERSION = '1.0.0';
  const BUILD_NUMBER = '2024.1';

  const openLink = async (url: string) => {
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
    } else {
      Alert.alert('Lỗi', 'Không thể mở liên kết này');
    }
  };

  const handleFeedback = () => {
    Alert.alert(
      'Góp ý',
      'Chọn cách bạn muốn gửi góp ý:',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Email',
          onPress: () => openLink('mailto:support@travelapp.com?subject=Góp ý Travel App')
        },
        {
          text: 'Đánh giá',
          onPress: () => {
            Alert.alert('Thông báo', 'Tính năng sắp được cập nhật');
          }
        }
      ]
    );
  };

  const handleSupport = () => {
    Alert.alert(
      'Hỗ trợ',
      'Chọn cách bạn muốn được hỗ trợ:',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'FAQ',
          onPress: () => Alert.alert('Thông báo', 'Tính năng sắp được cập nhật')
        },
        {
          text: 'Liên hệ',
          onPress: () => openLink('mailto:support@travelapp.com?subject=Yêu cầu hỗ trợ')
        }
      ]
    );
  };

  const renderInfoItem = (icon: string, title: string, value: string) => (
    <View style={styles.infoItem}>
      <View style={styles.infoLeft}>
        <Ionicons name={icon as any} size={20} color={COLORS.primary} />
        <Text style={styles.infoTitle}>{title}</Text>
      </View>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );

  const renderActionItem = (
    icon: string,
    title: string,
    description: string,
    onPress: () => void
  ) => (
    <TouchableOpacity style={styles.actionItem} onPress={onPress}>
      <View style={styles.actionLeft}>
        <Ionicons name={icon as any} size={22} color={COLORS.primary} />
        <View style={styles.actionTextContainer}>
          <Text style={styles.actionTitle}>{title}</Text>
          <Text style={styles.actionDescription}>{description}</Text>
        </View>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#666" />
    </TouchableOpacity>
  );

  const renderLinkItem = (icon: string, title: string, url: string) => (
    <TouchableOpacity 
      style={styles.linkItem} 
      onPress={() => openLink(url)}
    >
      <View style={styles.linkLeft}>
        <Ionicons name={icon as any} size={20} color={COLORS.primary} />
        <Text style={styles.linkTitle}>{title}</Text>
      </View>
      <Ionicons name="open-outline" size={18} color="#666" />
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* App Logo & Name */}
      <View style={styles.header}>
        <View style={styles.logo}>
          <Ionicons name="airplane" size={40} color="#fff" />
        </View>
        <Text style={styles.appName}>Travel App</Text>
        <Text style={styles.appSlogan}>Người bạn đồng hành du lịch</Text>
      </View>

      {/* App Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Thông tin ứng dụng</Text>
        {renderInfoItem('information-circle-outline', 'Phiên bản', APP_VERSION)}
        {renderInfoItem('build-outline', 'Build', BUILD_NUMBER)}
        {renderInfoItem('code-outline', 'Nền tảng', 'React Native')}
        {renderInfoItem('calendar-outline', 'Cập nhật', '15/12/2024')}
      </View>

      {/* Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Hành động</Text>
        {renderActionItem(
          'chatbubbles-outline',
          'Góp ý & Đánh giá',
          'Chia sẻ ý kiến để cải thiện ứng dụng',
          handleFeedback
        )}
        {renderActionItem(
          'help-circle-outline',
          'Hỗ trợ',
          'Nhận trợ giúp khi sử dụng ứng dụng',
          handleSupport
        )}
        {renderActionItem(
          'share-outline',
          'Chia sẻ ứng dụng',
          'Giới thiệu Travel App cho bạn bè',
          () => {
            Alert.alert('Chia sẻ', 'Tính năng sắp được cập nhật');
          }
        )}
      </View>

      {/* Legal Links */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Pháp lý</Text>
        {renderLinkItem(
          'document-text-outline',
          'Điều khoản sử dụng',
          'https://travelapp.com/terms'
        )}
        {renderLinkItem(
          'shield-checkmark-outline',
          'Chính sách bảo mật',
          'https://travelapp.com/privacy'
        )}
        {renderLinkItem(
          'license-outline',
          'Giấy phép mã nguồn',
          'https://travelapp.com/licenses'
        )}
      </View>

      {/* Social Links */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Kết nối</Text>
        {renderLinkItem(
          'logo-facebook',
          'Facebook',
          'https://facebook.com/travelapp'
        )}
        {renderLinkItem(
          'logo-instagram',
          'Instagram',
          'https://instagram.com/travelapp'
        )}
        {renderLinkItem(
          'logo-twitter',
          'Twitter',
          'https://twitter.com/travelapp'
        )}
        {renderLinkItem(
          'mail-outline',
          'Email',
          'mailto:info@travelapp.com'
        )}
      </View>

      {/* Features */}
      <View style={styles.featuresSection}>
        <Text style={styles.sectionTitle}>Tính năng chính</Text>
        <View style={styles.featuresList}>
          <View style={styles.featureItem}>
            <Ionicons name="map-outline" size={16} color={COLORS.primary} />
            <Text style={styles.featureText}>Khám phá địa điểm</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="calendar-outline" size={16} color={COLORS.primary} />
            <Text style={styles.featureText}>Quản lý lịch trình</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="card-outline" size={16} color={COLORS.primary} />
            <Text style={styles.featureText}>Theo dõi chi tiêu</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="heart-outline" size={16} color={COLORS.primary} />
            <Text style={styles.featureText}>Lưu địa điểm yêu thích</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="cloud-outline" size={16} color={COLORS.primary} />
            <Text style={styles.featureText}>Sao lưu dữ liệu</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="notifications-outline" size={16} color={COLORS.primary} />
            <Text style={styles.featureText}>Thông báo thông minh</Text>
          </View>
        </View>
      </View>

      {/* Copyright */}
      <View style={styles.footer}>
        <Text style={styles.copyright}>© 2024 Travel App. All rights reserved.</Text>
        <Text style={styles.madeWith}>
          Made with ❤️ in Vietnam
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  actionDescription: {
    color: '#666',
    fontSize: 12,
  },
  actionItem: {
    alignItems: 'center',
    borderBottomColor: '#f8f8f8',
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  actionLeft: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
  },
  actionTextContainer: {
    flex: 1,
    marginLeft: 12,
  },
  actionTitle: {
    color: '#333',
    fontSize: 16,
    marginBottom: 2,
  },
  appName: {
    color: '#333',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  appSlogan: {
    color: '#666',
    fontSize: 14,
  },
  container: {
    backgroundColor: '#f5f5f5',
    flex: 1,
  },
  copyright: {
    color: '#999',
    fontSize: 12,
    marginBottom: 4,
    textAlign: 'center',
  },
  featureItem: {
    alignItems: 'center',
    flexDirection: 'row',
    paddingVertical: 8,
  },
  featureText: {
    color: '#666',
    fontSize: 14,
    marginLeft: 12,
  },
  featuresList: {
    paddingBottom: 8,
    paddingHorizontal: 20,
  },
  featuresSection: {
    backgroundColor: '#fff',
    marginBottom: 16,
    paddingVertical: 8,
  },
  footer: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 30,
  },
  header: {
    alignItems: 'center',
    backgroundColor: '#fff',
    marginBottom: 16,
    paddingVertical: 30,
  },
  infoItem: {
    alignItems: 'center',
    borderBottomColor: '#f8f8f8',
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  infoLeft: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  infoTitle: {
    color: '#333',
    fontSize: 14,
    marginLeft: 12,
  },
  infoValue: {
    color: '#666',
    fontSize: 14,
    fontWeight: '600',
  },
  linkItem: {
    alignItems: 'center',
    borderBottomColor: '#f8f8f8',
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  linkLeft: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  linkTitle: {
    color: '#333',
    fontSize: 14,
    marginLeft: 12,
  },
  logo: {
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: 40,
    height: 80,
    justifyContent: 'center',
    marginBottom: 16,
    width: 80,
  },
  madeWith: {
    color: '#666',
    fontSize: 12,
    textAlign: 'center',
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
});

export default AboutScreen;