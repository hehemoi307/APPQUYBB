import AsyncStorage from '@react-native-async-storage/async-storage';
import { ScheduleItem } from '../types';

const SCHEDULE_STORAGE_KEY = 'travel_schedule_items';

export const scheduleService = {
  // Lấy tất cả lịch trình
  async getAllSchedules(): Promise<ScheduleItem[]> {
    try {
      const data = await AsyncStorage.getItem(SCHEDULE_STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error loading schedules:', error);
      return [];
    }
  },

  // Lấy lịch trình theo chuyến đi
  async getSchedulesByTrip(tripId: string): Promise<ScheduleItem[]> {
    try {
      const schedules = await this.getAllSchedules();
      return schedules
        .filter(schedule => schedule.tripId === tripId)
        .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
    } catch (error) {
      console.error('Error loading schedules by trip:', error);
      return [];
    }
  },

  // Lấy lịch trình theo ngày
  async getSchedulesByDate(date: Date): Promise<ScheduleItem[]> {
    try {
      const schedules = await this.getAllSchedules();
      const targetDate = date.toDateString();
      
      return schedules
        .filter(schedule => {
          const scheduleDate = new Date(schedule.startTime).toDateString();
          return scheduleDate === targetDate;
        })
        .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
    } catch (error) {
      console.error('Error loading schedules by date:', error);
      return [];
    }
  },

  // Lấy lịch trình trong khoảng thời gian
  async getSchedulesInRange(startDate: Date, endDate: Date): Promise<ScheduleItem[]> {
    try {
      const schedules = await this.getAllSchedules();
      
      return schedules
        .filter(schedule => {
          const scheduleTime = new Date(schedule.startTime);
          return scheduleTime >= startDate && scheduleTime <= endDate;
        })
        .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
    } catch (error) {
      console.error('Error loading schedules in range:', error);
      return [];
    }
  },

  // Lấy chi tiết một lịch trình
  async getScheduleById(scheduleId: string): Promise<ScheduleItem | null> {
    try {
      const schedules = await this.getAllSchedules();
      return schedules.find(schedule => schedule.id === scheduleId) || null;
    } catch (error) {
      console.error('Error loading schedule:', error);
      return null;
    }
  },

  // Thêm lịch trình mới
  async addSchedule(schedule: Omit<ScheduleItem, 'id'>): Promise<ScheduleItem> {
    try {
      const schedules = await this.getAllSchedules();
      const newSchedule: ScheduleItem = {
        ...schedule,
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        startTime: new Date(schedule.startTime),
        endTime: new Date(schedule.endTime),
      };

      schedules.push(newSchedule);
      await AsyncStorage.setItem(SCHEDULE_STORAGE_KEY, JSON.stringify(schedules));
      
      return newSchedule;
    } catch (error) {
      console.error('Error adding schedule:', error);
      throw error;
    }
  },

  // Cập nhật lịch trình
  async updateSchedule(scheduleId: string, updates: Partial<Omit<ScheduleItem, 'id'>>): Promise<ScheduleItem | null> {
    try {
      const schedules = await this.getAllSchedules();
      const index = schedules.findIndex(schedule => schedule.id === scheduleId);
      
      if (index === -1) {
        throw new Error('Schedule not found');
      }

      schedules[index] = {
        ...schedules[index],
        ...updates,
        startTime: updates.startTime ? new Date(updates.startTime) : schedules[index].startTime,
        endTime: updates.endTime ? new Date(updates.endTime) : schedules[index].endTime,
      };

      await AsyncStorage.setItem(SCHEDULE_STORAGE_KEY, JSON.stringify(schedules));
      return schedules[index];
    } catch (error) {
      console.error('Error updating schedule:', error);
      throw error;
    }
  },

  // Xóa lịch trình
  async deleteSchedule(scheduleId: string): Promise<void> {
    try {
      const schedules = await this.getAllSchedules();
      const filteredSchedules = schedules.filter(schedule => schedule.id !== scheduleId);
      
      await AsyncStorage.setItem(SCHEDULE_STORAGE_KEY, JSON.stringify(filteredSchedules));
    } catch (error) {
      console.error('Error deleting schedule:', error);
      throw error;
    }
  },

  // Xóa tất cả lịch trình của một chuyến đi
  async deleteSchedulesByTrip(tripId: string): Promise<void> {
    try {
      const schedules = await this.getAllSchedules();
      const filteredSchedules = schedules.filter(schedule => schedule.tripId !== tripId);
      
      await AsyncStorage.setItem(SCHEDULE_STORAGE_KEY, JSON.stringify(filteredSchedules));
    } catch (error) {
      console.error('Error deleting schedules by trip:', error);
      throw error;
    }
  },

  // Kiểm tra xung đột thời gian
  async checkTimeConflict(
    tripId: string, 
    startTime: Date, 
    endTime: Date, 
    excludeScheduleId?: string
  ): Promise<ScheduleItem[]> {
    try {
      const schedules = await this.getSchedulesByTrip(tripId);
      
      return schedules.filter(schedule => {
        if (excludeScheduleId && schedule.id === excludeScheduleId) {
          return false;
        }
        
        const scheduleStart = new Date(schedule.startTime);
        const scheduleEnd = new Date(schedule.endTime);
        
        // Kiểm tra overlap
        return (
          (startTime >= scheduleStart && startTime < scheduleEnd) ||
          (endTime > scheduleStart && endTime <= scheduleEnd) ||
          (startTime <= scheduleStart && endTime >= scheduleEnd)
        );
      });
    } catch (error) {
      console.error('Error checking time conflict:', error);
      return [];
    }
  },

  // Thống kê lịch trình
  async getScheduleStats(tripId: string): Promise<{
    totalActivities: number;
    totalDuration: number; // minutes
    byType: Record<ScheduleItem['type'], number>;
    totalCost: number;
  }> {
    try {
      const schedules = await this.getSchedulesByTrip(tripId);
      
      const stats = {
        totalActivities: schedules.length,
        totalDuration: 0,
        byType: {
          attraction: 0,
          transport: 0,
          hotel: 0,
          restaurant: 0,
          other: 0,
        } as Record<ScheduleItem['type'], number>,
        totalCost: 0,
      };

      schedules.forEach(schedule => {
        // Tính thời gian (phút)
        const duration = (new Date(schedule.endTime).getTime() - new Date(schedule.startTime).getTime()) / (1000 * 60);
        stats.totalDuration += duration;
        
        // Đếm theo loại
        stats.byType[schedule.type]++;
        
        // Tính tổng chi phí
        if (schedule.cost) {
          stats.totalCost += schedule.cost;
        }
      });

      return stats;
    } catch (error) {
      console.error('Error getting schedule stats:', error);
      return {
        totalActivities: 0,
        totalDuration: 0,
        byType: {
          attraction: 0,
          transport: 0,
          hotel: 0,
          restaurant: 0,
          other: 0,
        },
        totalCost: 0,
      };
    }
  },

  // Tạo lịch trình từ địa điểm yêu thích
  async createScheduleFromFavorite(
    tripId: string,
    favoritePlace: any,
    startTime: Date,
    duration: number = 120 // minutes
  ): Promise<ScheduleItem> {
    const endTime = new Date(startTime.getTime() + duration * 60000);
    
    const scheduleData: Omit<ScheduleItem, 'id'> = {
      tripId,
      title: favoritePlace.name,
      description: favoritePlace.vicinity || '',
      startTime,
      endTime,
      location: favoritePlace.vicinity || favoritePlace.formatted_address,
      attractionId: favoritePlace.place_id,
      type: this.getTypeFromGooglePlaceTypes(favoritePlace.types || []),
      notes: `Được thêm từ danh sách yêu thích\nĐánh giá: ${favoritePlace.rating || 'N/A'}/5`,
    };

    return await this.addSchedule(scheduleData);
  },

  // Helper: Xác định loại từ Google Place types
  getTypeFromGooglePlaceTypes(types: string[]): ScheduleItem['type'] {
    if (types.includes('lodging')) return 'hotel';
    if (types.includes('restaurant') || types.includes('food')) return 'restaurant';
    if (types.includes('bus_station') || types.includes('transit_station')) return 'transport';
    if (types.includes('tourist_attraction') || types.includes('museum')) return 'attraction';
    return 'other';
  },
};