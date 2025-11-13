export const COLORS = {
  primary: '#2196F3',
  secondary: '#FF9800',
  success: '#4CAF50',
  warning: '#FFC107',
  error: '#F44336',
  info: '#00BCD4',
  
  // Trip status colors
  planning: '#FFA726',
  ongoing: '#66BB6A',
  completed: '#42A5F5',
  
  // Text colors
  textPrimary: '#333333',
  textSecondary: '#666666',
  textTertiary: '#999999',
  textWhite: '#FFFFFF',
  
  // Background colors
  background: '#f5f5f5',
  surface: '#ffffff',
  border: '#dddddd',
  
  // Category colors
  transport: '#4CAF50',
  food: '#FF9800',
  hotel: '#2196F3',
  attraction: '#9C27B0',
  shopping: '#F44336',
  entertainment: '#E91E63',
  other: '#607D8B',
} as const;

export const SIZES = {
  // Font sizes
  fontTiny: 10,
  fontSmall: 12,
  fontRegular: 14,
  fontMedium: 16,
  fontLarge: 18,
  fontXLarge: 24,
  fontXXLarge: 32,
  
  // Spacing
  spacingTiny: 4,
  spacingSmall: 8,
  spacingRegular: 16,
  spacingMedium: 24,
  spacingLarge: 32,
  spacingXLarge: 48,
  
  // Radius
  radiusSmall: 4,
  radiusRegular: 8,
  radiusMedium: 12,
  radiusLarge: 16,
  radiusRound: 50,
  
  // Icon sizes
  iconSmall: 16,
  iconRegular: 20,
  iconMedium: 24,
  iconLarge: 32,
  iconXLarge: 48,
} as const;

export const CURRENCY = {
  VND: 'VND',
  USD: 'USD',
  EUR: 'EUR',
} as const;

export const DATE_FORMATS = {
  display: 'dd/MM/yyyy',
  api: 'yyyy-MM-dd',
  full: 'dd/MM/yyyy HH:mm',
} as const;

export const VALIDATION_RULES = {
  minTripNameLength: 3,
  maxTripNameLength: 100,
  minDestinationLength: 3,
  maxDestinationLength: 100,
  minBudget: 100000, // 100,000 VNĐ
  maxTripDuration: 365, // days
  maxFutureYears: 2,
} as const;

export const EXPENSE_CATEGORIES = {
  expense: [
    { id: '1', name: 'Di chuyển', icon: 'car', color: COLORS.transport },
    { id: '2', name: 'Ăn uống', icon: 'restaurant', color: COLORS.food },
    { id: '3', name: 'Khách sạn', icon: 'bed', color: COLORS.hotel },
    { id: '4', name: 'Tham quan', icon: 'camera', color: COLORS.attraction },
    { id: '5', name: 'Mua sắm', icon: 'bag', color: COLORS.shopping },
    { id: '6', name: 'Giải trí', icon: 'game-controller', color: COLORS.entertainment },
    { id: '7', name: 'Khác', icon: 'ellipsis-horizontal', color: COLORS.other },
  ],
} as const;

// API Configuration
export const API_CONFIG = {
  // Replace with your actual Google Places API key
  GOOGLE_PLACES_API_KEY: 'YOUR_GOOGLE_PLACES_API_KEY_HERE',
  GOOGLE_MAPS_API_KEY: 'YOUR_GOOGLE_MAPS_API_KEY_HERE',
} as const;