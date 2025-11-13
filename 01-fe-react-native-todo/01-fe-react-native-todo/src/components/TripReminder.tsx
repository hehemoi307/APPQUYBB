// Trip reminder component for notification testing

import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import NotificationService from '../services/NotificationService';
import ToastService from '../services/ToastService';

interface TripReminderProps {
  tripId: string;
  destination: string;
  startDate: string;
  onDismiss: () => void;
}

const TripReminder: React.FC<TripReminderProps> = ({
  tripId,
  destination,
  startDate,
  onDismiss,
}) => {
  const { theme } = useTheme();

  useEffect(() => {
    // Schedule notifications for this trip
    const trip = {
      id: tripId,
      destination,
      startDate,
    };

    NotificationService.scheduleTripReminders(trip);
  }, [tripId, destination, startDate]);

  const handleTestNotification = () => {
    NotificationService.scheduleNotification({
      type: 'trip_reminder',
      title: `Chuyến đi đến ${destination}`,
      body: `Chuyến đi sẽ bắt đầu vào ${new Date(startDate).toLocaleDateString('vi-VN')}`,
      priority: 'normal',
      category: 'travel',
      data: { tripId, destination },
    });

    ToastService.success('Đã tạo thông báo nhắc nhở');
  };

  const handleWeatherAlert = () => {
    NotificationService.scheduleWeatherAlert(tripId, {
      temperature: 15,
      description: 'mưa lớn',
      location: destination,
    });

    ToastService.info('Đã kiểm tra cảnh báo thời tiết');
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.card }]}>
      <View style={styles.header}>
        <Ionicons name="notifications" size={24} color={theme.primary} />
        <Text style={[styles.title, { color: theme.text }]}>
          Thông báo chuyến đi
        </Text>
        <TouchableOpacity onPress={onDismiss}>
          <Ionicons name="close" size={24} color={theme.textSecondary} />
        </TouchableOpacity>
      </View>

      <Text style={[styles.description, { color: theme.textSecondary }]}>
        Quản lý thông báo cho chuyến đi đến {destination}
      </Text>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: theme.primary }]}
          onPress={handleTestNotification}
        >
          <Ionicons name="alarm" size={20} color="#FFFFFF" />
          <Text style={styles.actionText}>Tạo nhắc nhở</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: theme.warning }]}
          onPress={handleWeatherAlert}
        >
          <Ionicons name="cloud-outline" size={20} color="#FFFFFF" />
          <Text style={styles.actionText}>Cảnh báo thời tiết</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.info}>
        <Text style={[styles.infoText, { color: theme.textSecondary }]}>
          • Nhắc nhở khởi hành: 2 giờ trước
        </Text>
        <Text style={[styles.infoText, { color: theme.textSecondary }]}>
          • Nhắc chuẩn bị hành lý: 3 ngày trước
        </Text>
        <Text style={[styles.infoText, { color: theme.textSecondary }]}>
          • Cảnh báo thời tiết tự động
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  actionButton: {
    alignItems: 'center',
    borderRadius: 8,
    flex: 1,
    flexDirection: 'row',
    gap: 5,
    justifyContent: 'center',
    paddingVertical: 10,
  },
  actionText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 15,
  },
  container: {
    borderRadius: 12,
    margin: 10,
    padding: 15,
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 15,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  info: {
    borderTopColor: 'rgba(0,0,0,0.1)',
    borderTopWidth: 1,
    paddingTop: 10,
  },
  infoText: {
    fontSize: 12,
    marginBottom: 3,
  },
  title: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 10,
  },
});

export default TripReminder;