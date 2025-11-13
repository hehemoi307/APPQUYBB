import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Trip,
  Expense,
  ScheduleItem,
  Attraction,
  StorageKeys,
  DEFAULT_EXPENSE_CATEGORIES,
  DEFAULT_ATTRACTION_CATEGORIES,
} from '../types';

// Trip Management
export const loadTrips = async (): Promise<Trip[]> => {
  try {
    const tripsJson = await AsyncStorage.getItem(StorageKeys.TRIPS);
    if (tripsJson) {
      const trips = JSON.parse(tripsJson);
      // Convert date strings back to Date objects
      return trips.map((trip: any) => ({
        ...trip,
        startDate: new Date(trip.startDate),
        endDate: new Date(trip.endDate),
        createdAt: new Date(trip.createdAt),
        updatedAt: new Date(trip.updatedAt),
      }));
    }
    return [];
  } catch (error) {
    console.error('Error loading trips:', error);
    return [];
  }
};

export const saveTrip = async (trip: Trip): Promise<void> => {
  try {
    const trips = await loadTrips();
    const existingIndex = trips.findIndex(t => t.id === trip.id);
    
    if (existingIndex >= 0) {
      trips[existingIndex] = { ...trip, updatedAt: new Date() };
    } else {
      trips.push(trip);
    }
    
    await AsyncStorage.setItem(StorageKeys.TRIPS, JSON.stringify(trips));
  } catch (error) {
    console.error('Error saving trip:', error);
    throw error;
  }
};

export const deleteTrip = async (tripId: string): Promise<void> => {
  try {
    const trips = await loadTrips();
    const filteredTrips = trips.filter(trip => trip.id !== tripId);
    await AsyncStorage.setItem(StorageKeys.TRIPS, JSON.stringify(filteredTrips));
    
    // Also delete related expenses and schedules
    await deleteExpensesByTrip(tripId);
    await deleteSchedulesByTrip(tripId);
  } catch (error) {
    console.error('Error deleting trip:', error);
    throw error;
  }
};

export const getTripById = async (tripId: string): Promise<Trip | null> => {
  try {
    const trips = await loadTrips();
    return trips.find(trip => trip.id === tripId) || null;
  } catch (error) {
    console.error('Error getting trip by id:', error);
    return null;
  }
};

export const loadTrip = async (tripId: string): Promise<Trip | null> => {
  try {
    const trips = await loadTrips();
    return trips.find(trip => trip.id === tripId) || null;
  } catch (error) {
    console.error('Error loading trip:', error);
    return null;
  }
};

// Expense Management
export const loadExpenses = async (tripId?: string): Promise<Expense[]> => {
  try {
    const expensesJson = await AsyncStorage.getItem(StorageKeys.EXPENSES);
    if (expensesJson) {
      let expenses = JSON.parse(expensesJson);
      // Convert date strings back to Date objects
      expenses = expenses.map((expense: any) => ({
        ...expense,
        date: new Date(expense.date),
        createdAt: new Date(expense.createdAt),
      }));
      
      if (tripId) {
        return expenses.filter((expense: Expense) => expense.tripId === tripId);
      }
      return expenses;
    }
    return [];
  } catch (error) {
    console.error('Error loading expenses:', error);
    return [];
  }
};

export const loadExpense = async (expenseId: string): Promise<Expense | null> => {
  try {
    const expenses = await loadExpenses();
    return expenses.find(expense => expense.id === expenseId) || null;
  } catch (error) {
    console.error('Error loading expense:', error);
    return null;
  }
};

export const saveExpense = async (expense: Expense): Promise<void> => {
  try {
    const expenses = await loadExpenses();
    const existingIndex = expenses.findIndex(e => e.id === expense.id);
    
    if (existingIndex >= 0) {
      expenses[existingIndex] = expense;
    } else {
      expenses.push(expense);
    }
    
    await AsyncStorage.setItem(StorageKeys.EXPENSES, JSON.stringify(expenses));
  } catch (error) {
    console.error('Error saving expense:', error);
    throw error;
  }
};

export const deleteExpense = async (expenseId: string): Promise<void> => {
  try {
    const expenses = await loadExpenses();
    const filteredExpenses = expenses.filter(expense => expense.id !== expenseId);
    await AsyncStorage.setItem(StorageKeys.EXPENSES, JSON.stringify(filteredExpenses));
  } catch (error) {
    console.error('Error deleting expense:', error);
    throw error;
  }
};

export const deleteExpensesByTrip = async (tripId: string): Promise<void> => {
  try {
    const expenses = await loadExpenses();
    const filteredExpenses = expenses.filter(expense => expense.tripId !== tripId);
    await AsyncStorage.setItem(StorageKeys.EXPENSES, JSON.stringify(filteredExpenses));
  } catch (error) {
    console.error('Error deleting expenses by trip:', error);
    throw error;
  }
};

export const getExpenseById = async (expenseId: string): Promise<Expense | null> => {
  try {
    const expenses = await loadExpenses();
    return expenses.find(expense => expense.id === expenseId) || null;
  } catch (error) {
    console.error('Error getting expense by id:', error);
    return null;
  }
};

// Schedule Management
export const loadSchedules = async (tripId?: string): Promise<ScheduleItem[]> => {
  try {
    const schedulesJson = await AsyncStorage.getItem(StorageKeys.SCHEDULES);
    if (schedulesJson) {
      let schedules = JSON.parse(schedulesJson);
      // Convert date strings back to Date objects
      schedules = schedules.map((schedule: any) => ({
        ...schedule,
        startTime: new Date(schedule.startTime),
        endTime: new Date(schedule.endTime),
      }));
      
      if (tripId) {
        return schedules.filter((schedule: ScheduleItem) => schedule.tripId === tripId);
      }
      return schedules;
    }
    return [];
  } catch (error) {
    console.error('Error loading schedules:', error);
    return [];
  }
};

export const saveSchedule = async (schedule: ScheduleItem): Promise<void> => {
  try {
    const schedules = await loadSchedules();
    const existingIndex = schedules.findIndex(s => s.id === schedule.id);
    
    if (existingIndex >= 0) {
      schedules[existingIndex] = schedule;
    } else {
      schedules.push(schedule);
    }
    
    await AsyncStorage.setItem(StorageKeys.SCHEDULES, JSON.stringify(schedules));
  } catch (error) {
    console.error('Error saving schedule:', error);
    throw error;
  }
};

export const deleteSchedule = async (scheduleId: string): Promise<void> => {
  try {
    const schedules = await loadSchedules();
    const filteredSchedules = schedules.filter(schedule => schedule.id !== scheduleId);
    await AsyncStorage.setItem(StorageKeys.SCHEDULES, JSON.stringify(filteredSchedules));
  } catch (error) {
    console.error('Error deleting schedule:', error);
    throw error;
  }
};

export const deleteSchedulesByTrip = async (tripId: string): Promise<void> => {
  try {
    const schedules = await loadSchedules();
    const filteredSchedules = schedules.filter(schedule => schedule.tripId !== tripId);
    await AsyncStorage.setItem(StorageKeys.SCHEDULES, JSON.stringify(filteredSchedules));
  } catch (error) {
    console.error('Error deleting schedules by trip:', error);
    throw error;
  }
};

export const getScheduleById = async (scheduleId: string): Promise<ScheduleItem | null> => {
  try {
    const schedules = await loadSchedules();
    return schedules.find(schedule => schedule.id === scheduleId) || null;
  } catch (error) {
    console.error('Error getting schedule by id:', error);
    return null;
  }
};

// Attraction Management
export const loadAttractions = async (): Promise<Attraction[]> => {
  try {
    const attractionsJson = await AsyncStorage.getItem(StorageKeys.ATTRACTIONS);
    if (attractionsJson) {
      return JSON.parse(attractionsJson);
    }
    // Return sample attractions if none exist
    return getSampleAttractions();
  } catch (error) {
    console.error('Error loading attractions:', error);
    return getSampleAttractions();
  }
};

export const saveAttraction = async (attraction: Attraction): Promise<void> => {
  try {
    const attractions = await loadAttractions();
    const existingIndex = attractions.findIndex(a => a.id === attraction.id);
    
    if (existingIndex >= 0) {
      attractions[existingIndex] = attraction;
    } else {
      attractions.push(attraction);
    }
    
    await AsyncStorage.setItem(StorageKeys.ATTRACTIONS, JSON.stringify(attractions));
  } catch (error) {
    console.error('Error saving attraction:', error);
    throw error;
  }
};

export const getAttractionById = async (attractionId: string): Promise<Attraction | null> => {
  try {
    const attractions = await loadAttractions();
    return attractions.find(attraction => attraction.id === attractionId) || null;
  } catch (error) {
    console.error('Error getting attraction by id:', error);
    return null;
  }
};

// Categories Management
export const loadExpenseCategories = async () => {
  try {
    const categoriesJson = await AsyncStorage.getItem(StorageKeys.CATEGORIES);
    if (categoriesJson) {
      return JSON.parse(categoriesJson);
    }
    // Save and return default categories if none exist
    await AsyncStorage.setItem(StorageKeys.CATEGORIES, JSON.stringify({
      expense: DEFAULT_EXPENSE_CATEGORIES,
      attraction: DEFAULT_ATTRACTION_CATEGORIES,
    }));
    return {
      expense: DEFAULT_EXPENSE_CATEGORIES,
      attraction: DEFAULT_ATTRACTION_CATEGORIES,
    };
  } catch (error) {
    console.error('Error loading categories:', error);
    return {
      expense: DEFAULT_EXPENSE_CATEGORIES,
      attraction: DEFAULT_ATTRACTION_CATEGORIES,
    };
  }
};

// Utility functions
const getSampleAttractions = (): Attraction[] => {
  return [
    {
      id: '1',
      name: 'Hồ Hoàn Kiếm',
      description: 'Hồ nước ngọt nằm ở trung tâm thành phố Hà Nội, là một trong những biểu tượng của thủ đô Việt Nam.',
      location: {
        address: 'Quận Hoàn Kiếm',
        city: 'Hà Nội',
        country: 'Việt Nam',
        coordinates: {
          latitude: 21.0285,
          longitude: 105.8542,
        },
      },
      category: DEFAULT_ATTRACTION_CATEGORIES[0],
      rating: 4.3,
      reviewCount: 1250,
      priceRange: '$',
      images: ['https://example.com/hoan-kiem-lake.jpg'],
      tags: ['Hồ nước', 'Di tích lịch sử', 'Trung tâm thành phố'],
      openingHours: {
        'monday': '24/7',
        'tuesday': '24/7',
        'wednesday': '24/7',
        'thursday': '24/7',
        'friday': '24/7',
        'saturday': '24/7',
        'sunday': '24/7',
      },
      averageVisitDuration: 60,
      bestTimeToVisit: ['Sáng sớm', 'Chiều tối'],
    },
    {
      id: '2',
      name: 'Chợ Bến Thành',
      description: 'Chợ truyền thống nổi tiếng của TP. Hồ Chí Minh, nơi bán đủ loại hàng hóa từ thực phẩm đến đồ lưu niệm.',
      location: {
        address: 'Quận 1',
        city: 'Hồ Chí Minh',
        country: 'Việt Nam',
        coordinates: {
          latitude: 10.7720,
          longitude: 106.6981,
        },
      },
      category: DEFAULT_ATTRACTION_CATEGORIES[5],
      rating: 4.0,
      reviewCount: 890,
      priceRange: '$$',
      images: ['https://example.com/ben-thanh-market.jpg'],
      tags: ['Chợ truyền thống', 'Mua sắm', 'Ẩm thực'],
      openingHours: {
        'monday': '06:00-18:00',
        'tuesday': '06:00-18:00',
        'wednesday': '06:00-18:00',
        'thursday': '06:00-18:00',
        'friday': '06:00-18:00',
        'saturday': '06:00-18:00',
        'sunday': '06:00-18:00',
      },
      averageVisitDuration: 120,
      bestTimeToVisit: ['Buổi sáng', 'Buổi chiều'],
    },
  ];
};

// Generate unique ID
export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// Rich Content Types
export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface MediaAttachment {
  id: string;
  uri: string;
  type: 'image' | 'document';
  name: string;
  size?: number;
}

export interface RichContent {
  checklist: ChecklistItem[];
  attachments: MediaAttachment[];
  voiceMemos: string[];
}

export interface NoteReminder {
  datetime: string;
  message: string;
  enabled: boolean;
}

// Notes Management
export interface NoteItem {
  id: string;
  title: string;
  content: string;
  category: 'Lịch trình' | 'Ăn uống' | 'Lưu trú' | 'Di chuyển' | 'Mua sắm' | 'Ghi chú' | 'Khác';
  priority: 'Cao' | 'Trung bình' | 'Thấp';
  createdAt: string;
  updatedAt: string;
  richContent?: RichContent;
  reminders?: NoteReminder[];
}

const NOTES_STORAGE_KEY = '@trip_notes';

// Lưu notes vào AsyncStorage
export const saveNotes = async (notes: NoteItem[]): Promise<void> => {
  try {
    const jsonValue = JSON.stringify(notes);
    await AsyncStorage.setItem(NOTES_STORAGE_KEY, jsonValue);
  } catch (error) {
    console.error('Lỗi khi lưu notes:', error);
    throw error;
  }
};

// Lấy notes từ AsyncStorage
export const loadNotes = async (): Promise<NoteItem[]> => {
  try {
    const jsonValue = await AsyncStorage.getItem(NOTES_STORAGE_KEY);
    if (jsonValue != null) {
      return JSON.parse(jsonValue);
    }
    return getInitialNotes(); // Trả về notes mặc định nếu chưa có data
  } catch (error) {
    console.error('Lỗi khi tải notes:', error);
    return getInitialNotes();
  }
};

// Thêm note mới
export const addNote = async (note: Omit<NoteItem, 'id' | 'createdAt' | 'updatedAt'>): Promise<NoteItem> => {
  try {
    const notes = await loadNotes();
    const newNote: NoteItem = {
      ...note,
      id: generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    notes.push(newNote);
    await saveNotes(notes);
    return newNote;
  } catch (error) {
    console.error('Lỗi khi thêm note:', error);
    throw error;
  }
};

// Cập nhật note
export const updateNote = async (id: string, updates: Partial<Omit<NoteItem, 'id' | 'createdAt'>>): Promise<NoteItem | null> => {
  try {
    const notes = await loadNotes();
    const noteIndex = notes.findIndex(note => note.id === id);
    
    if (noteIndex === -1) {
      return null;
    }

    notes[noteIndex] = {
      ...notes[noteIndex],
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    await saveNotes(notes);
    return notes[noteIndex];
  } catch (error) {
    console.error('Lỗi khi cập nhật note:', error);
    throw error;
  }
};

// Xóa note
export const deleteNote = async (id: string): Promise<boolean> => {
  try {
    const notes = await loadNotes();
    const filteredNotes = notes.filter(note => note.id !== id);
    
    if (filteredNotes.length === notes.length) {
      return false; // Không tìm thấy note để xóa
    }

    await saveNotes(filteredNotes);
    return true;
  } catch (error) {
    console.error('Lỗi khi xóa note:', error);
    throw error;
  }
};

// Lấy notes mặc định
const getInitialNotes = (): NoteItem[] => {
  return [
    {
      id: '1',
      title: 'Kiểm tra hành lý',
      content: 'Chuẩn bị quần áo, giày dép phù hợp với thời tiết địa phương.',
      category: 'Lịch trình',
      priority: 'Cao',
      createdAt: new Date(Date.now() - 86400000).toISOString(), // 1 ngày trước
      updatedAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: '2', 
      title: 'Đặt chỗ nhà hàng',
      content: 'Tìm hiểu các món ăn đặc sản địa phương và đặt bàn trước.',
      category: 'Ăn uống',
      priority: 'Trung bình',
      createdAt: new Date(Date.now() - 172800000).toISOString(), // 2 ngày trước
      updatedAt: new Date(Date.now() - 172800000).toISOString(),
    },
    {
      id: '3',
      title: 'Check-in khách sạn',
      content: 'Xác nhận thời gian check-in và yêu cầu phòng view đẹp.',
      category: 'Lưu trú', 
      priority: 'Cao',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
  ];
};

// Tìm kiếm notes
export const searchNotes = async (query: string): Promise<NoteItem[]> => {
  try {
    const notes = await loadNotes();
    if (!query.trim()) {
      return notes;
    }

    const lowercaseQuery = query.toLowerCase();
    return notes.filter(note =>
      note.title.toLowerCase().includes(lowercaseQuery) ||
      note.content.toLowerCase().includes(lowercaseQuery) ||
      note.category.toLowerCase().includes(lowercaseQuery)
    );
  } catch (error) {
    console.error('Lỗi khi tìm kiếm notes:', error);
    return [];
  }
};

// Lọc notes theo category và priority
export const filterNotes = async (category?: string, priority?: string): Promise<NoteItem[]> => {
  try {
    const notes = await loadNotes();
    return notes.filter(note => {
      const matchCategory = !category || note.category === category;
      const matchPriority = !priority || note.priority === priority;
      return matchCategory && matchPriority;
    });
  } catch (error) {
    console.error('Lỗi khi lọc notes:', error);
    return [];
  }
};

// Sắp xếp notes
export const sortNotes = (notes: NoteItem[], sortBy: 'date' | 'title' | 'priority' = 'date', ascending = false): NoteItem[] => {
  return [...notes].sort((a, b) => {
    let comparison = 0;
    
    switch (sortBy) {
      case 'title':
        comparison = a.title.localeCompare(b.title);
        break;
      case 'priority':
        const priorityOrder = { 'Cao': 3, 'Trung bình': 2, 'Thấp': 1 };
        comparison = priorityOrder[a.priority] - priorityOrder[b.priority];
        break;
      case 'date':
      default:
        comparison = new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
        break;
    }
    
    return ascending ? comparison : -comparison;
  });
};