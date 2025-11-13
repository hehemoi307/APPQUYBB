import { ScheduleItem } from '../types';

// Định dạng thời gian
export const formatTime = (date: Date): string => {
  return date.toLocaleTimeString('vi-VN', { 
    hour: '2-digit', 
    minute: '2-digit',
    hour12: false 
  });
};

// Định dạng khoảng thời gian
export const formatTimeRange = (startTime: Date, endTime: Date): string => {
  return `${formatTime(startTime)} - ${formatTime(endTime)}`;
};

// Tính thời lượng (phút)
export const calculateDuration = (startTime: Date, endTime: Date): number => {
  return Math.round((endTime.getTime() - startTime.getTime()) / (1000 * 60));
};

// Định dạng thời lượng
export const formatDuration = (minutes: number): string => {
  if (minutes < 60) {
    return `${minutes} phút`;
  }
  
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  
  if (remainingMinutes === 0) {
    return `${hours} giờ`;
  }
  
  return `${hours}h ${remainingMinutes}m`;
};

// Lấy tên hiển thị cho loại hoạt động
export const getActivityTypeLabel = (type: ScheduleItem['type']): string => {
  const labels = {
    attraction: 'Tham quan',
    transport: 'Di chuyển', 
    hotel: 'Lưu trú',
    restaurant: 'Ăn uống',
    other: 'Khác',
  };
  return labels[type];
};

// Lấy icon cho loại hoạt động
export const getActivityTypeIcon = (type: ScheduleItem['type']): string => {
  const icons = {
    attraction: 'camera-outline',
    transport: 'car-outline',
    hotel: 'bed-outline', 
    restaurant: 'restaurant-outline',
    other: 'ellipsis-horizontal-outline',
  };
  return icons[type];
};

// Lấy màu cho loại hoạt động
export const getActivityTypeColor = (type: ScheduleItem['type']): string => {
  const colors = {
    attraction: '#FF6B6B',    // Đỏ nhạt
    transport: '#4ECDC4',     // Xanh ngọc
    hotel: '#45B7D1',        // Xanh dương
    restaurant: '#96CEB4',    // Xanh lá
    other: '#FECA57',        // Vàng
  };
  return colors[type];
};

// Kiểm tra thời gian hợp lệ
export const isValidTimeRange = (startTime: Date, endTime: Date): boolean => {
  return endTime.getTime() > startTime.getTime();
};

// Kiểm tra hoạt động có đang diễn ra không
export const isActivityActive = (startTime: Date, endTime: Date): boolean => {
  const now = new Date();
  return now >= startTime && now <= endTime;
};

// Kiểm tra hoạt động đã qua chưa
export const isActivityCompleted = (endTime: Date): boolean => {
  return new Date() > endTime;
};

// Kiểm tra hoạt động sắp diễn ra
export const isActivityUpcoming = (startTime: Date): boolean => {
  const now = new Date();
  const oneHour = 60 * 60 * 1000; // 1 giờ tính bằng ms
  return startTime > now && (startTime.getTime() - now.getTime()) <= oneHour;
};

// Tạo ID duy nhất cho lịch trình
export const generateScheduleId = (): string => {
  return `schedule_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

// Nhóm lịch trình theo ngày
export const groupSchedulesByDate = (schedules: ScheduleItem[]): Record<string, ScheduleItem[]> => {
  const grouped: Record<string, ScheduleItem[]> = {};
  
  schedules.forEach(schedule => {
    const dateKey = new Date(schedule.startTime).toDateString();
    if (!grouped[dateKey]) {
      grouped[dateKey] = [];
    }
    grouped[dateKey].push(schedule);
  });
  
  // Sắp xếp trong mỗi ngày
  Object.keys(grouped).forEach(dateKey => {
    grouped[dateKey].sort((a, b) => 
      new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
    );
  });
  
  return grouped;
};

// Tính tổng thời gian trong ngày
export const calculateDayDuration = (schedules: ScheduleItem[]): number => {
  return schedules.reduce((total, schedule) => 
    total + calculateDuration(new Date(schedule.startTime), new Date(schedule.endTime)), 0
  );
};

// Kiểm tra xung đột thời gian
export const hasTimeConflict = (
  newStart: Date, 
  newEnd: Date, 
  existingSchedules: ScheduleItem[],
  excludeId?: string
): ScheduleItem | null => {
  for (const schedule of existingSchedules) {
    if (excludeId && schedule.id === excludeId) continue;
    
    const scheduleStart = new Date(schedule.startTime);
    const scheduleEnd = new Date(schedule.endTime);
    
    // Kiểm tra overlap
    if (
      (newStart >= scheduleStart && newStart < scheduleEnd) ||
      (newEnd > scheduleStart && newEnd <= scheduleEnd) ||
      (newStart <= scheduleStart && newEnd >= scheduleEnd)
    ) {
      return schedule;
    }
  }
  
  return null;
};

// Gợi ý thời gian trống
export const suggestAvailableTime = (
  date: Date, 
  duration: number, // phút
  existingSchedules: ScheduleItem[]
): Date[] => {
  const suggestions: Date[] = [];
  const dayStart = new Date(date);
  dayStart.setHours(8, 0, 0, 0); // Bắt đầu từ 8h sáng
  
  const dayEnd = new Date(date);
  dayEnd.setHours(22, 0, 0, 0); // Kết thúc lúc 10h tối
  
  // Sắp xếp lịch trình trong ngày
  const daySchedules = existingSchedules
    .filter(schedule => {
      const scheduleDate = new Date(schedule.startTime).toDateString();
      return scheduleDate === date.toDateString();
    })
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
  
  // Kiểm tra từ đầu ngày
  if (daySchedules.length === 0) {
    suggestions.push(new Date(dayStart));
    return suggestions;
  }
  
  // Kiểm tra khoảng trống trước lịch trình đầu tiên
  const firstSchedule = daySchedules[0];
  const firstStart = new Date(firstSchedule.startTime);
  
  if (firstStart.getTime() - dayStart.getTime() >= duration * 60000) {
    suggestions.push(new Date(dayStart));
  }
  
  // Kiểm tra khoảng trống giữa các lịch trình
  for (let i = 0; i < daySchedules.length - 1; i++) {
    const currentEnd = new Date(daySchedules[i].endTime);
    const nextStart = new Date(daySchedules[i + 1].startTime);
    
    const gap = nextStart.getTime() - currentEnd.getTime();
    if (gap >= duration * 60000) {
      suggestions.push(new Date(currentEnd));
    }
  }
  
  // Kiểm tra sau lịch trình cuối cùng
  const lastSchedule = daySchedules[daySchedules.length - 1];
  const lastEnd = new Date(lastSchedule.endTime);
  
  if (dayEnd.getTime() - lastEnd.getTime() >= duration * 60000) {
    suggestions.push(new Date(lastEnd));
  }
  
  return suggestions.slice(0, 3); // Tối đa 3 gợi ý
};

// Validate dữ liệu lịch trình
export const validateSchedule = (
  schedule: Omit<ScheduleItem, 'id'>
): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  if (!schedule.title?.trim()) {
    errors.push('Tên hoạt động không được để trống');
  }
  
  if (!schedule.tripId?.trim()) {
    errors.push('Chuyến đi không được để trống');
  }
  
  if (!isValidTimeRange(schedule.startTime, schedule.endTime)) {
    errors.push('Thời gian kết thúc phải sau thời gian bắt đầu');
  }
  
  const duration = calculateDuration(schedule.startTime, schedule.endTime);
  if (duration < 15) {
    errors.push('Hoạt động phải kéo dài ít nhất 15 phút');
  }
  
  if (duration > 24 * 60) {
    errors.push('Hoạt động không được vượt quá 24 giờ');
  }
  
  if (schedule.cost && schedule.cost < 0) {
    errors.push('Chi phí không được âm');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
};