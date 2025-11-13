export interface Trip {
  id: string;
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  budget: number;
  description?: string;
  status: 'upcoming' | 'ongoing' | 'completed' | 'planning';
  images?: string[];
  createdBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Expense {
  id: string;
  tripId: string;
  category: ExpenseCategory;
  title: string;
  amount: number;
  currency: string;
  date: Date;
  description?: string;
  location?: string;
  createdAt: Date;
}

export interface ExpenseCategory {
  id: string;
  name: string;
  color: string;
  icon: string;
}

export interface ScheduleItem {
  id: string;
  tripId: string;
  title: string;
  description?: string;
  startTime: Date;
  endTime: Date;
  location?: string;
  attractionId?: string;
  type: 'attraction' | 'transport' | 'hotel' | 'restaurant' | 'other';
  cost?: number;
  notes?: string;
}

export interface Attraction {
  id: string;
  name: string;
  description: string;
  location: {
    address: string;
    city: string;
    country: string;
    coordinates?: {
      latitude: number;
      longitude: number;
    };
  };
  category: AttractionCategory;
  rating: number;
  reviewCount: number;
  priceRange: '$' | '$$' | '$$$' | '$$$$';
  images: string[];
  tags: string[];
  openingHours?: {
    [key: string]: string; // 'monday': '09:00-18:00'
  };
  averageVisitDuration?: number; // in minutes
  bestTimeToVisit?: string[];
  website?: string;
  phone?: string;
}

export interface AttractionCategory {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export interface Review {
  id: string;
  attractionId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  date: Date;
  helpful: number;
}

// Wallet Types
export interface Wallet {
  id: string;
  balance: number;
  currency: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface WalletTransaction {
  id: string;
  walletId: string;
  type: 'deposit' | 'withdraw' | 'expense' | 'refund';
  amount: number;
  description: string;
  relatedId?: string; // expenseId for expense transactions
  bankInfo?: BankTransferInfo;
  status: 'pending' | 'completed' | 'failed' | 'cancelled';
  date: Date;
  createdAt: Date;
}

export interface BankTransferInfo {
  bankName: string;
  bankCode: string;
  accountNumber: string;
  accountHolder: string;
  transferCode?: string;
  transferNote?: string;
}

// Navigation Types
export type RootTabParamList = {
  ChuyenDi: undefined;
  ChiTieu: undefined;
  LichTrinh: undefined;
  KhamPha: undefined;
  CaiDat: undefined;
  Todos: undefined;
};

export type TripStackParamList = {
  DanhSachChuyenDi: undefined;
  ChiTietChuyenDi: { tripId: string };
  TaoChuyenDi: undefined;
  SuaChuyenDi: { tripId: string };
};

export type ExpenseStackParamList = {
  DanhSachChiTieu: { tripId?: string };
  ChiTietChiTieu: { expenseId: string };
  TaoChiTieu: { tripId?: string };
  SuaChiTieu: { expenseId: string };
  BaoCaoChiTieu: { tripId?: string };
  Vi: undefined;
  NapTien: undefined;
  LichSuVi: undefined;
};

export type ScheduleStackParamList = {
  DanhSachLichTrinh: undefined;
  ChiTietLichTrinh: { scheduleId: string };
  TaoLichTrinh: { tripId: string };
  SuaLichTrinh: { scheduleId: string };
};

export type SettingsStackParamList = {
  SettingsHome: undefined;
  Profile: undefined;
  Preferences: undefined;
  BackupRestore: undefined;
  Notifications: undefined;
  About: undefined;
};

export type ExploreStackParamList = {
  DanhSachDiemDen: { city?: string; category?: string };
  ChiTietDiemDen: { attractionId: string };
  BanDoDiemDen: { city?: string };
  DanhGia: { attractionId: string };
};

// Storage Keys
export enum StorageKeys {
  TRIPS = '@travel_expense_trips',
  EXPENSES = '@travel_expense_expenses',
  SCHEDULES = '@travel_expense_schedules',
  ATTRACTIONS = '@travel_expense_attractions',
  CATEGORIES = '@travel_expense_categories',
  USER_PREFERENCES = '@travel_expense_user_preferences',
}

// Default Categories
export const DEFAULT_EXPENSE_CATEGORIES: ExpenseCategory[] = [
  { id: '1', name: 'Vận chuyển', color: '#4CAF50', icon: 'car' },
  { id: '2', name: 'Ăn uống', color: '#FF9800', icon: 'restaurant' },
  { id: '3', name: 'Khách sạn', color: '#2196F3', icon: 'bed' },
  { id: '4', name: 'Tham quan', color: '#9C27B0', icon: 'camera' },
  { id: '5', name: 'Mua sắm', color: '#F44336', icon: 'shopping-bag' },
  { id: '6', name: 'Giải trí', color: '#E91E63', icon: 'music' },
  { id: '7', name: 'Khác', color: '#607D8B', icon: 'more-horizontal' },
];

// Google Places Types
export interface GooglePlace {
  place_id: string;
  name: string;
  formatted_address: string;
  geometry: {
    location: {
      lat: number;
      lng: number;
    };
    viewport?: {
      northeast: { lat: number; lng: number };
      southwest: { lat: number; lng: number };
    };
  };
  rating?: number;
  user_ratings_total?: number;
  price_level?: number;
  types: string[];
  photos?: Array<{
    photo_reference: string;
    height: number;
    width: number;
  }>;
  opening_hours?: {
    open_now: boolean;
    weekday_text?: string[];
  };
  formatted_phone_number?: string;
  website?: string;
}

export interface SearchFilter {
  category: string;
  minRating?: number;
  priceRange?: number[];
  radius?: number; // in meters
  openNow?: boolean;
  sortBy: 'distance' | 'rating' | 'popularity' | 'price';
}

export interface LocationCoordinate {
  latitude: number;
  longitude: number;
}

export interface SearchResult {
  places: GooglePlace[];
  nextPageToken?: string;
  status: string;
}

// Favorite Places
export interface FavoritePlace {
  id: string;
  placeId: string;
  name: string;
  address: string;
  category: string;
  rating?: number;
  coordinate: LocationCoordinate;
  savedAt: Date;
  tripId?: string; // if saved for a specific trip
}

export const DEFAULT_ATTRACTION_CATEGORIES: AttractionCategory[] = [
  { id: '1', name: 'Di tích lịch sử', color: '#8BC34A', icon: 'home' },
  { id: '2', name: 'Bảo tàng', color: '#FF5722', icon: 'book' },
  { id: '3', name: 'Công viên', color: '#4CAF50', icon: 'tree' },
  { id: '4', name: 'Bãi biển', color: '#03A9F4', icon: 'sun' },
  { id: '5', name: 'Núi non', color: '#795548', icon: 'triangle' },
  { id: '6', name: 'Chợ truyền thống', color: '#FF9800', icon: 'shopping-cart' },
  { id: '7', name: 'Nhà thờ/Chùa', color: '#9C27B0', icon: 'heart' },
  { id: '8', name: 'Công viên giải trí', color: '#E91E63', icon: 'star' },
];

// Search Categories for Google Places
export const SEARCH_CATEGORIES = [
  {
    id: 'lodging',
    name: 'Khách sạn',
    icon: 'bed',
    color: '#2196F3',
    googleTypes: ['lodging', 'hotel', 'resort'],
  },
  {
    id: 'restaurant',
    name: 'Nhà hàng',
    icon: 'restaurant',
    color: '#FF9800',
    googleTypes: ['restaurant', 'food', 'meal_takeaway'],
  },
  {
    id: 'tourist_attraction',
    name: 'Điểm du lịch',
    icon: 'camera',
    color: '#9C27B0',
    googleTypes: ['tourist_attraction', 'museum', 'amusement_park'],
  },
  {
    id: 'shopping',
    name: 'Mua sắm',
    icon: 'shopping-bag',
    color: '#F44336',
    googleTypes: ['shopping_mall', 'store', 'clothing_store'],
  },
  {
    id: 'entertainment',
    name: 'Giải trí',
    icon: 'music',
    color: '#E91E63',
    googleTypes: ['night_club', 'bar', 'movie_theater', 'casino'],
  },
  {
    id: 'hospital',
    name: 'Y tế',
    icon: 'medical',
    color: '#4CAF50',
    googleTypes: ['hospital', 'pharmacy', 'doctor'],
  },
  {
    id: 'gas_station',
    name: 'Xăng dầu',
    icon: 'car',
    color: '#607D8B',
    googleTypes: ['gas_station', 'car_rental'],
  },
  {
    id: 'atm',
    name: 'Ngân hàng/ATM',
    icon: 'card',
    color: '#00BCD4',
    googleTypes: ['bank', 'atm', 'finance'],
  },
];
