import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const FeatureTestDemoScreen: React.FC = () => {
  const features = [
    {
      id: 1,
      title: 'Xem Thời Tiết',
      icon: 'cloud',
      color: '#2196F3',
      description: 'Dự báo thời tiết 7 ngày, gợi ý trang phục',
      status: '✅ Đã tích hợp'
    },
    {
      id: 2, 
      title: 'Quản Lý Ngân Sách',
      icon: 'wallet',
      color: '#4CAF50',
      description: 'Theo dõi chi tiêu, cảnh báo ngân sách',
      status: '✅ Đã tích hợp'
    },
    {
      id: 3,
      title: 'Chụp Ảnh & Media',
      icon: 'camera',
      color: '#FF9800',
      description: 'Camera, thư viện, AI analysis, album',
      status: '✅ Đã tích hợp'
    }
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Test Tính Năng Đã Tích Hợp</Text>
        <Text style={styles.subtitle}>Các tính năng đã được tích hợp thành công</Text>
      </View>

      {features.map((feature) => (
        <TouchableOpacity key={feature.id} style={styles.featureCard}>
          <View style={[styles.iconContainer, { backgroundColor: feature.color }]}>
            <Ionicons name={feature.icon as any} size={24} color="white" />
          </View>
          
          <View style={styles.featureContent}>
            <Text style={styles.featureTitle}>{feature.title}</Text>
            <Text style={styles.featureDescription}>{feature.description}</Text>
            <Text style={styles.featureStatus}>{feature.status}</Text>
          </View>
          
          <Ionicons name="chevron-forward" size={20} color="#666" />
        </TouchableOpacity>
      ))}

      <View style={styles.instructions}>
        <Text style={styles.instructionsTitle}>Hướng Dẫn Test:</Text>
        
        <View style={styles.step}>
          <Text style={styles.stepNumber}>1</Text>
          <Text style={styles.stepText}>Vào tab "Chuyến Đi" → Chọn một chuyến đi</Text>
        </View>
        
        <View style={styles.step}>
          <Text style={styles.stepNumber}>2</Text>
          <Text style={styles.stepText}>Trong modal chi tiết chuyến đi:</Text>
        </View>
        
        <View style={styles.subStep}>
          <Text style={styles.subStepText}>• Tab "Tổng quan" → Nút "Xem thời tiết"</Text>
          <Text style={styles.subStepText}>• Tab "Ngân sách" → Nút "Quản lý chi tiêu"</Text>
          <Text style={styles.subStepText}>• Tab "Hình ảnh" → Nút "Quản lý media"</Text>
        </View>

        <View style={styles.statusBox}>
          <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
          <Text style={styles.statusText}>App đang chạy thành công trên emulator</Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f5f5f5',
    flex: 1,
  },
  featureCard: {
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    elevation: 2,
    flexDirection: 'row',
    marginBottom: 12,
    marginHorizontal: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  featureContent: {
    flex: 1,
  },
  featureDescription: {
    color: '#666',
    fontSize: 14,
    marginBottom: 4,
  },
  featureStatus: {
    color: '#4CAF50',
    fontSize: 12,
    fontWeight: '500',
  },
  featureTitle: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  header: {
    backgroundColor: 'white',
    marginBottom: 20,
    padding: 20,
  },
  iconContainer: {
    alignItems: 'center',
    borderRadius: 24,
    height: 48,
    justifyContent: 'center',
    marginRight: 16,
    width: 48,
  },
  instructions: {
    backgroundColor: 'white',
    borderRadius: 12,
    margin: 16,
    padding: 16,
  },
  instructionsTitle: {
    color: '#333',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  statusBox: {
    alignItems: 'center',
    backgroundColor: '#E8F5E8',
    borderRadius: 8,
    flexDirection: 'row',
    marginTop: 16,
    padding: 12,
  },
  statusText: {
    color: '#2E7D32',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
  },
  step: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    marginBottom: 12,
  },
  stepNumber: {
    backgroundColor: '#2196F3',
    borderRadius: 12,
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    height: 24,
    lineHeight: 24,
    marginRight: 12,
    textAlign: 'center',
    width: 24,
  },
  stepText: {
    color: '#333',
    flex: 1,
    fontSize: 14,
    lineHeight: 24,
  },
  subStep: {
    marginBottom: 12,
    marginLeft: 36,
  },
  subStepText: {
    color: '#666',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 4,
  },
  subtitle: {
    color: '#666',
    fontSize: 16,
  },
  title: {
    color: '#333',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
});

export default FeatureTestDemoScreen;