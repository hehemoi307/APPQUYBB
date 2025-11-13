import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';

import { SettingsStackParamList } from '../../types';
import { COLORS } from '../../utils/constants';

type Props = {
  navigation: StackNavigationProp<SettingsStackParamList, 'BackupRestore'>;
};

const BackupRestoreScreen: React.FC<Props> = ({ navigation }) => {
  const [backupInProgress, setBackupInProgress] = useState(false);
  const [restoreInProgress, setRestoreInProgress] = useState(false);
  const [lastBackupDate, setLastBackupDate] = useState<Date | null>(new Date());

  const handleBackup = async () => {
    Alert.alert(
      'Sao lưu dữ liệu',
      'Bạn có muốn sao lưu tất cả dữ liệu của mình không?',
      [
        { text: 'Hủy', style: 'cancel' },
        { text: 'Sao lưu', onPress: performBackup }
      ]
    );
  };

  const performBackup = async () => {
    setBackupInProgress(true);
    try {
      // Simulate backup process
      await new Promise(resolve => setTimeout(resolve, 3000));
      setLastBackupDate(new Date());
      Alert.alert('Thành công', 'Đã sao lưu dữ liệu thành công');
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể sao lưu dữ liệu. Vui lòng thử lại.');
    } finally {
      setBackupInProgress(false);
    }
  };

  const handleRestore = async () => {
    Alert.alert(
      'Khôi phục dữ liệu',
      'Thao tác này sẽ ghi đè lên tất cả dữ liệu hiện tại. Bạn có chắc chắn?',
      [
        { text: 'Hủy', style: 'cancel' },
        { text: 'Khôi phục', style: 'destructive', onPress: performRestore }
      ]
    );
  };

  const performRestore = async () => {
    setRestoreInProgress(true);
    try {
      // Simulate restore process
      await new Promise(resolve => setTimeout(resolve, 3000));
      Alert.alert('Thành công', 'Đã khôi phục dữ liệu thành công');
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể khôi phục dữ liệu. Vui lòng thử lại.');
    } finally {
      setRestoreInProgress(false);
    }
  };

  const handleExportData = () => {
    Alert.alert('Xuất dữ liệu', 'Tính năng sắp được cập nhật');
  };

  const handleImportData = () => {
    Alert.alert('Nhập dữ liệu', 'Tính năng sắp được cập nhật');
  };

  const renderActionCard = (
    icon: string,
    title: string,
    description: string,
    buttonText: string,
    onPress: () => void,
    loading?: boolean,
    variant: 'primary' | 'secondary' | 'danger' = 'primary'
  ) => (
    <View style={styles.actionCard}>
      <View style={styles.cardHeader}>
        <Ionicons 
          name={icon as any} 
          size={28} 
          color={
            variant === 'danger' ? '#FF4444' : 
            variant === 'secondary' ? '#666' : 
            COLORS.primary
          } 
        />
        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>{title}</Text>
          <Text style={styles.cardDescription}>{description}</Text>
        </View>
      </View>
      
      <TouchableOpacity
        style={[
          styles.actionButton,
          variant === 'danger' && styles.dangerButton,
          variant === 'secondary' && styles.secondaryButton,
          loading && styles.disabledButton
        ]}
        onPress={onPress}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator size="small" color="#fff" />
        ) : (
          <Text style={[
            styles.buttonText,
            variant === 'secondary' && styles.secondaryButtonText
          ]}>
            {buttonText}
          </Text>
        )}
      </TouchableOpacity>
    </View>
  );

  const renderInfoSection = () => (
    <View style={styles.infoSection}>
      <Text style={styles.sectionTitle}>Thông tin sao lưu</Text>
      
      <View style={styles.infoRow}>
        <Text style={styles.infoLabel}>Lần sao lưu cuối:</Text>
        <Text style={styles.infoValue}>
          {lastBackupDate 
            ? lastBackupDate.toLocaleDateString('vi-VN') 
            : 'Chưa sao lưu'}
        </Text>
      </View>
      
      <View style={styles.infoRow}>
        <Text style={styles.infoLabel}>Kích thước dữ liệu:</Text>
        <Text style={styles.infoValue}>~2.5 MB</Text>
      </View>
      
      <View style={styles.infoRow}>
        <Text style={styles.infoLabel}>Vị trí lưu trữ:</Text>
        <Text style={styles.infoValue}>Cloud Storage</Text>
      </View>
      
      <View style={styles.infoRow}>
        <Text style={styles.infoLabel}>Tự động sao lưu:</Text>
        <Text style={[styles.infoValue, { color: COLORS.success }]}>Đã bật</Text>
      </View>
    </View>
  );

  const renderWarningSection = () => (
    <View style={styles.warningSection}>
      <Ionicons name="warning" size={24} color="#FF9800" />
      <View style={styles.warningContent}>
        <Text style={styles.warningTitle}>Lưu ý quan trọng</Text>
        <Text style={styles.warningText}>
          • Sao lưu bao gồm: chuyến đi, chi tiêu, lịch trình và cài đặt
        </Text>
        <Text style={styles.warningText}>
          • Khôi phục sẽ ghi đè lên tất cả dữ liệu hiện tại
        </Text>
        <Text style={styles.warningText}>
          • Đảm bảo kết nối mạng ổn định khi thực hiện
        </Text>
      </View>
    </View>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {renderInfoSection()}
      
      {renderActionCard(
        'cloud-upload-outline',
        'Sao lưu dữ liệu',
        'Lưu trữ tất cả dữ liệu lên cloud để bảo vệ an toàn',
        'Bắt đầu sao lưu',
        handleBackup,
        backupInProgress
      )}

      {renderActionCard(
        'cloud-download-outline',
        'Khôi phục dữ liệu',
        'Khôi phục dữ liệu từ bản sao lưu gần nhất',
        'Khôi phục',
        handleRestore,
        restoreInProgress,
        'danger'
      )}

      {renderActionCard(
        'download-outline',
        'Xuất dữ liệu',
        'Tải về file dữ liệu để chia sẻ hoặc lưu trữ',
        'Xuất dữ liệu',
        handleExportData,
        false,
        'secondary'
      )}

      {renderActionCard(
        'document-attach-outline',
        'Nhập dữ liệu',
        'Nhập dữ liệu từ file đã xuất trước đó',
        'Chọn file',
        handleImportData,
        false,
        'secondary'
      )}

      {renderWarningSection()}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  actionButton: {
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  actionCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 16,
    marginHorizontal: 16,
    padding: 20,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  cardContent: {
    flex: 1,
    marginLeft: 16,
  },
  cardDescription: {
    color: '#666',
    fontSize: 14,
    lineHeight: 20,
  },
  cardHeader: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    marginBottom: 16,
  },
  cardTitle: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  container: {
    backgroundColor: '#f5f5f5',
    flex: 1,
  },
  dangerButton: {
    backgroundColor: '#FF4444',
  },
  disabledButton: {
    opacity: 0.6,
  },
  infoLabel: {
    color: '#666',
    fontSize: 14,
  },
  infoRow: {
    alignItems: 'center',
    borderBottomColor: '#f0f0f0',
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  infoSection: {
    backgroundColor: '#fff',
    borderRadius: 12,
    margin: 16,
    padding: 20,
  },
  infoValue: {
    color: '#333',
    fontSize: 14,
    fontWeight: '600',
  },
  secondaryButton: {
    backgroundColor: '#f8f9fa',
    borderColor: '#e0e0e0',
    borderWidth: 1,
  },
  secondaryButtonText: {
    color: '#333',
  },
  sectionTitle: {
    color: '#333',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  warningContent: {
    flex: 1,
    marginLeft: 12,
  },
  warningSection: {
    alignItems: 'flex-start',
    backgroundColor: '#FFF8E1',
    borderLeftColor: '#FF9800',
    borderLeftWidth: 4,
    borderRadius: 12,
    flexDirection: 'row',
    marginBottom: 20,
    marginHorizontal: 16,
    padding: 16,
  },
  warningText: {
    color: '#F57C00',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 4,
  },
  warningTitle: {
    color: '#E65100',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
});

export default BackupRestoreScreen;