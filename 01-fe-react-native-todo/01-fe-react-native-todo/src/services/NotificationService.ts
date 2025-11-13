// Comprehensive notification service for travel app
// Handles push notifications, weather alerts, packing reminders, and trip notifications

// Mock implementations for development
const MockNotifications = {
  requestPermissionsAsync: () => Promise.resolve({ status: 'granted' }),
  setNotificationHandler: (handler: any) => {},
  getExpoPushTokenAsync: () => Promise.resolve({ data: 'mock-token' }),
  setNotificationCategoryAsync: (id: string, actions: any[]) => Promise.resolve(),
  scheduleNotificationAsync: (notificationRequest: any) => Promise.resolve('mock-id'),
  presentNotificationAsync: (notification: any) => Promise.resolve(),
  cancelScheduledNotificationAsync: (id: string) => Promise.resolve(),
  setBadgeCountAsync: (count: number) => Promise.resolve(),
  AndroidNotificationPriority: {
    LOW: 'low',
    DEFAULT: 'default', 
    HIGH: 'high',
    MAX: 'max',
  },
};

const MockDevice = {
  isDevice: true,
};

// Use actual imports in production, mocks in development
const Notifications = MockNotifications;
const Device = MockDevice;

import { Platform } from 'react-native';

export interface TravelNotification {
  id: string;
  tripId?: string;
  type: NotificationType;
  title: string;
  body: string;
  data?: any;
  scheduledTime?: Date;
  isScheduled: boolean;
  isRecurring?: boolean;
  recurringPattern?: RecurringPattern;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  category: NotificationCategory;
  actionButtons?: NotificationAction[];
  isRead: boolean;
  createdAt: Date;
}

export type NotificationType = 
  | 'trip_reminder'
  | 'departure_countdown'
  | 'packing_reminder'
  | 'weather_alert'
  | 'budget_alert'
  | 'document_expiry'
  | 'travel_tip'
  | 'group_update'
  | 'location_reminder'
  | 'activity_reminder';

export type NotificationCategory = 
  | 'travel'
  | 'weather'
  | 'budget'
  | 'packing'
  | 'group'
  | 'safety'
  | 'tips';

export interface RecurringPattern {
  frequency: 'daily' | 'weekly' | 'monthly';
  daysOfWeek?: number[]; // 0-6, Sunday = 0
  dayOfMonth?: number; // 1-31
  endDate?: Date;
}

export interface NotificationAction {
  identifier: string;
  title: string;
  options?: {
    foreground?: boolean;
    destructive?: boolean;
    authenticationRequired?: boolean;
  };
}

export interface NotificationPreferences {
  enabled: boolean;
  categories: {
    [key in NotificationCategory]: boolean;
  };
  quietHours: {
    enabled: boolean;
    start: string; // "22:00"
    end: string; // "08:00"
  };
  weatherAlerts: {
    enabled: boolean;
    conditions: ('rain' | 'storm' | 'extreme_temp')[];
  };
  reminderTiming: {
    departure: number; // hours before departure
    packing: number; // days before departure
    documents: number; // days before expiry
  };
}

export class NotificationService {
  private static notifications: TravelNotification[] = [];
  private static preferences: NotificationPreferences = {
    enabled: true,
    categories: {
      travel: true,
      weather: true,
      budget: true,
      packing: true,
      group: true,
      safety: true,
      tips: false,
    },
    quietHours: {
      enabled: true,
      start: '22:00',
      end: '07:00',
    },
    weatherAlerts: {
      enabled: true,
      conditions: ['rain', 'storm'],
    },
    reminderTiming: {
      departure: 2, // 2 hours before
      packing: 3, // 3 days before
      documents: 30, // 30 days before expiry
    },
  };

  // Initialization
  static async initialize(): Promise<boolean> {
    try {
      // Set notification handler
      Notifications.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowAlert: true,
          shouldPlaySound: true,
          shouldSetBadge: true,
        }),
      });

      // Request permissions
      const { status } = await Notifications.requestPermissionsAsync();
      if (status !== 'granted') {
        return false;
      }

      // Configure notification categories and actions
      await this.setupNotificationCategories();

      // Get device push token for remote notifications
      if (Device.isDevice) {
        const token = (await Notifications.getExpoPushTokenAsync()).data;
        console.log('Push notification token:', token);
        // In real app, send this token to your server
      }

      return true;
    } catch (error) {
      console.error('Error initializing notifications:', error);
      return false;
    }
  }

  private static async setupNotificationCategories(): Promise<void> {
    const categories = [
      {
        identifier: 'TRIP_REMINDER',
        actions: [
          {
            identifier: 'VIEW_TRIP',
            title: 'Xem chi tiết',
            options: { foreground: true },
          },
          {
            identifier: 'SNOOZE',
            title: 'Nhắc lại sau',
            options: { foreground: false },
          },
        ],
      },
      {
        identifier: 'WEATHER_ALERT',
        actions: [
          {
            identifier: 'VIEW_WEATHER',
            title: 'Xem thời tiết',
            options: { foreground: true },
          },
          {
            identifier: 'DISMISS',
            title: 'Bỏ qua',
            options: { foreground: false },
          },
        ],
      },
      {
        identifier: 'PACKING_REMINDER',
        actions: [
          {
            identifier: 'VIEW_CHECKLIST',
            title: 'Xem checklist',
            options: { foreground: true },
          },
          {
            identifier: 'MARK_DONE',
            title: 'Đã chuẩn bị xong',
            options: { foreground: false },
          },
        ],
      },
    ];

    await Notifications.setNotificationCategoryAsync('TRIP_REMINDER', categories[0].actions);
    await Notifications.setNotificationCategoryAsync('WEATHER_ALERT', categories[1].actions);
    await Notifications.setNotificationCategoryAsync('PACKING_REMINDER', categories[2].actions);
  }

  // Notification Preferences
  static getPreferences(): NotificationPreferences {
    return { ...this.preferences };
  }

  static updatePreferences(updates: Partial<NotificationPreferences>): void {
    this.preferences = { ...this.preferences, ...updates };
    // In real app, save to persistent storage
  }

  static isCategoryEnabled(category: NotificationCategory): boolean {
    return this.preferences.enabled && this.preferences.categories[category];
  }

  static isQuietHours(date: Date = new Date()): boolean {
    if (!this.preferences.quietHours.enabled) return false;

    const time = date.toTimeString().substr(0, 5); // "HH:MM"
    const start = this.preferences.quietHours.start;
    const end = this.preferences.quietHours.end;

    if (start < end) {
      return time >= start && time <= end;
    } else {
      // Overnight quiet hours (e.g., 22:00 to 08:00)
      return time >= start || time <= end;
    }
  }

  // Trip-related Notifications
  static async scheduleTripReminders(trip: any): Promise<void> {
    const departureDate = new Date(trip.startDate);
    const now = new Date();

    // Departure countdown notifications
    const countdownTimes = [
      { days: 7, title: '1 tuần trước chuyến đi' },
      { days: 3, title: '3 ngày trước chuyến đi' },
      { days: 1, title: 'Ngày mai sẽ đi' },
      { hours: this.preferences.reminderTiming.departure, title: 'Sắp đến giờ khởi hành' },
    ];

    for (const countdown of countdownTimes) {
      const notificationTime = new Date(departureDate);
      
      if (countdown.days) {
        notificationTime.setDate(notificationTime.getDate() - countdown.days);
      } else if (countdown.hours) {
        notificationTime.setHours(notificationTime.getHours() - countdown.hours);
      }

      if (notificationTime > now) {
        await this.scheduleNotification({
          tripId: trip.id,
          type: 'departure_countdown',
          title: `${trip.destination} - ${countdown.title}`,
          body: `Chuyến đi đến ${trip.destination} sẽ bắt đầu vào ${departureDate.toLocaleDateString('vi-VN')}`,
          scheduledTime: notificationTime,
          priority: countdown.hours ? 'high' : 'normal',
          category: 'travel',
          data: { tripId: trip.id, action: 'view_trip' },
        });
      }
    }

    // Packing reminder
    const packingReminderDate = new Date(departureDate);
    packingReminderDate.setDate(packingReminderDate.getDate() - this.preferences.reminderTiming.packing);
    
    if (packingReminderDate > now) {
      await this.scheduleNotification({
        tripId: trip.id,
        type: 'packing_reminder',
        title: 'Nhắc nhở chuẩn bị hành lý',
        body: `Còn ${this.preferences.reminderTiming.packing} ngày nữa là đi ${trip.destination}. Đã chuẩn bị hành lý chưa?`,
        scheduledTime: packingReminderDate,
        priority: 'normal',
        category: 'packing',
        data: { tripId: trip.id, action: 'view_packing_list' },
      });
    }
  }

  // Weather Notifications
  static async scheduleWeatherAlert(tripId: string, weatherData: any): Promise<void> {
    if (!this.isCategoryEnabled('weather')) return;

    const { temperature, description, location } = weatherData;
    let shouldAlert = false;
    let alertMessage = '';

    // Check for severe weather conditions
    if (description.includes('storm') || description.includes('thunderstorm')) {
      if (this.preferences.weatherAlerts.conditions.includes('storm')) {
        shouldAlert = true;
        alertMessage = `Cảnh báo bão tại ${location}. Hãy cẩn thận và theo dõi thời tiết.`;
      }
    } else if (description.includes('rain') || description.includes('heavy rain')) {
      if (this.preferences.weatherAlerts.conditions.includes('rain')) {
        shouldAlert = true;
        alertMessage = `Dự báo mưa tại ${location}. Nhớ mang theo ô và áo mưa.`;
      }
    } else if (temperature > 35 || temperature < 0) {
      if (this.preferences.weatherAlerts.conditions.includes('extreme_temp')) {
        shouldAlert = true;
        alertMessage = `Nhiệt độ cực đoan tại ${location}: ${temperature}°C. Hãy chuẩn bị phù hợp.`;
      }
    }

    if (shouldAlert) {
      await this.scheduleNotification({
        tripId,
        type: 'weather_alert',
        title: 'Cảnh báo thời tiết',
        body: alertMessage,
        scheduledTime: new Date(Date.now() + 5 * 60 * 1000), // 5 minutes from now
        priority: 'high',
        category: 'weather',
        data: { tripId, weatherData },
      });
    }
  }

  // Budget Notifications
  static async scheduleBudgetAlert(tripId: string, budgetData: any): Promise<void> {
    if (!this.isCategoryEnabled('budget')) return;

    const { spentAmount, totalBudget, isOverBudget } = budgetData;
    const spentPercentage = (spentAmount / totalBudget) * 100;

    let shouldAlert = false;
    let alertMessage = '';
    let priority: 'low' | 'normal' | 'high' | 'urgent' = 'normal';

    if (isOverBudget) {
      shouldAlert = true;
      alertMessage = `Đã vượt quá ngân sách! Chi tiêu hiện tại: ${spentAmount.toLocaleString('vi-VN')} VNĐ`;
      priority = 'urgent';
    } else if (spentPercentage >= 90) {
      shouldAlert = true;
      alertMessage = `Sắp hết ngân sách! Đã sử dụng ${spentPercentage.toFixed(1)}% budget`;
      priority = 'high';
    } else if (spentPercentage >= 75) {
      shouldAlert = true;
      alertMessage = `Đã sử dụng ${spentPercentage.toFixed(1)}% ngân sách. Hãy kiểm soát chi tiêu`;
      priority = 'normal';
    }

    if (shouldAlert) {
      await this.scheduleNotification({
        tripId,
        type: 'budget_alert',
        title: 'Cảnh báo ngân sách',
        body: alertMessage,
        priority,
        category: 'budget',
        data: { tripId, budgetData },
      });
    }
  }

  // Location-based Notifications
  static async scheduleLocationReminder(tripId: string, locationData: any): Promise<void> {
    const { nearbyAttractions, restaurants } = locationData;

    if (nearbyAttractions.length > 0) {
      await this.scheduleNotification({
        tripId,
        type: 'location_reminder',
        title: 'Điểm tham quan gần đây',
        body: `Có ${nearbyAttractions.length} điểm tham quan thú vị gần bạn!`,
        priority: 'low',
        category: 'travel',
        data: { tripId, attractions: nearbyAttractions },
      });
    }

    if (restaurants.length > 0) {
      await this.scheduleNotification({
        tripId,
        type: 'location_reminder',
        title: 'Nhà hàng được đề xuất',
        body: `Có ${restaurants.length} nhà hàng ngon gần đây!`,
        priority: 'low',
        category: 'travel',
        data: { tripId, restaurants },
      });
    }
  }

  // Daily Travel Tips
  static async scheduleDailyTip(): Promise<void> {
    if (!this.isCategoryEnabled('tips')) return;

    const tips = [
      'Luôn mang theo một bản sao hộ chiếu khi du lịch nước ngoài',
      'Tải ứng dụng dịch thuật offline trước khi đi du lịch',
      'Kiểm tra chính sách hủy của khách sạn trước khi đặt phòng',
      'Mang theo thuốc cơ bản trong túi xách tay',
      'Chụp ảnh hành lý trước khi check-in',
      'Thông báo cho ngân hàng về kế hoạch du lịch',
      'Tải bản đồ offline để sử dụng khi không có mạng',
    ];

    const randomTip = tips[Math.floor(Math.random() * tips.length)];
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(9, 0, 0, 0);

    await this.scheduleNotification({
      type: 'travel_tip',
      title: 'Mẹo du lịch hàng ngày',
      body: randomTip,
      scheduledTime: tomorrow,
      priority: 'low',
      category: 'tips',
      isRecurring: true,
      recurringPattern: { frequency: 'daily' },
    });
  }

  // Core Notification Functions  
  static async scheduleNotification(notification: Omit<TravelNotification, 'id' | 'isScheduled' | 'isRead' | 'createdAt'>): Promise<string> {
    if (!this.isCategoryEnabled(notification.category)) {
      return '';
    }

    // Check quiet hours for non-urgent notifications
    if (notification.priority !== 'urgent' && this.isQuietHours(notification.scheduledTime)) {
      // Reschedule to end of quiet hours
      const rescheduledTime = new Date(notification.scheduledTime!);
      const [hours, minutes] = this.preferences.quietHours.end.split(':');
      rescheduledTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
      
      if (rescheduledTime <= notification.scheduledTime!) {
        rescheduledTime.setDate(rescheduledTime.getDate() + 1);
      }
      
      notification.scheduledTime = rescheduledTime;
    }

    const notificationId = `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const newNotification: TravelNotification = {
      ...notification,
      id: notificationId,
      isScheduled: !!notification.scheduledTime,
      isRead: false,
      createdAt: new Date(),
    };

    this.notifications.push(newNotification);

    // Schedule with Expo Notifications
    if (notification.scheduledTime) {
      await Notifications.scheduleNotificationAsync({
        identifier: notificationId,
        content: {
          title: notification.title,
          body: notification.body,
          data: notification.data,
          categoryIdentifier: this.getCategoryIdentifier(notification.type),
          priority: this.mapPriority(notification.priority),
        },
        trigger: {
          date: notification.scheduledTime,
        },
      });
    } else {
      // Send immediately
      await Notifications.presentNotificationAsync({
        title: notification.title,
        body: notification.body,
        data: notification.data,
      });
    }

    return notificationId;
  }

  static async cancelNotification(notificationId: string): Promise<boolean> {
    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
      this.notifications = this.notifications.filter(n => n.id !== notificationId);
      return true;
    } catch (error) {
      console.error('Error canceling notification:', error);
      return false;
    }
  }

  static async cancelTripNotifications(tripId: string): Promise<void> {
    const tripNotifications = this.notifications.filter(n => n.tripId === tripId);
    
    for (const notification of tripNotifications) {
      await this.cancelNotification(notification.id);
    }
  }

  // Notification Management
  static getAllNotifications(): TravelNotification[] {
    return [...this.notifications].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  static getUnreadNotifications(): TravelNotification[] {
    return this.notifications.filter(n => !n.isRead);
  }

  static markAsRead(notificationId: string): boolean {
    const notification = this.notifications.find(n => n.id === notificationId);
    if (notification) {
      notification.isRead = true;
      return true;
    }
    return false;
  }

  static markAllAsRead(): void {
    this.notifications.forEach(n => n.isRead = true);
  }

  static deleteNotification(notificationId: string): boolean {
    const index = this.notifications.findIndex(n => n.id === notificationId);
    if (index !== -1) {
      this.notifications.splice(index, 1);
      return true;
    }
    return false;
  }

  // Utility Functions
  private static getCategoryIdentifier(type: NotificationType): string {
    switch (type) {
      case 'trip_reminder':
      case 'departure_countdown':
        return 'TRIP_REMINDER';
      case 'weather_alert':
        return 'WEATHER_ALERT';
      case 'packing_reminder':
        return 'PACKING_REMINDER';
      default:
        return 'DEFAULT';
    }
  }

  private static mapPriority(priority: 'low' | 'normal' | 'high' | 'urgent'): string {
    switch (priority) {
      case 'low':
        return MockNotifications.AndroidNotificationPriority.LOW;
      case 'normal':
        return MockNotifications.AndroidNotificationPriority.DEFAULT;
      case 'high':
        return MockNotifications.AndroidNotificationPriority.HIGH;
      case 'urgent':
        return MockNotifications.AndroidNotificationPriority.MAX;
    }
  }

  // Badge Management
  static async updateBadgeCount(): Promise<void> {
    const unreadCount = this.getUnreadNotifications().length;
    await Notifications.setBadgeCountAsync(unreadCount);
  }

  static async clearBadge(): Promise<void> {
    await Notifications.setBadgeCountAsync(0);
  }

  // Notification History and Analytics
  static getNotificationStats(): {
    total: number;
    unread: number;
    byCategory: { [key in NotificationCategory]: number };
    byType: { [key in NotificationType]: number };
  } {
    const stats = {
      total: this.notifications.length,
      unread: this.getUnreadNotifications().length,
      byCategory: {} as { [key in NotificationCategory]: number },
      byType: {} as { [key in NotificationType]: number },
    };

    // Initialize counters
    Object.values(['travel', 'weather', 'budget', 'packing', 'group', 'safety', 'tips'] as NotificationCategory[]).forEach(cat => {
      stats.byCategory[cat] = 0;
    });

    Object.values([
      'trip_reminder', 'departure_countdown', 'packing_reminder', 'weather_alert',
      'budget_alert', 'document_expiry', 'travel_tip', 'group_update',
      'location_reminder', 'activity_reminder'
    ] as NotificationType[]).forEach(type => {
      stats.byType[type] = 0;
    });

    // Count notifications
    this.notifications.forEach(n => {
      stats.byCategory[n.category]++;
      stats.byType[n.type]++;
    });

    return stats;
  }
}

export default NotificationService;