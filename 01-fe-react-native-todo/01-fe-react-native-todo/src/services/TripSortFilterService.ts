export type SortOption = 'date-asc' | 'date-desc' | 'name-asc' | 'name-desc' | 'budget-asc' | 'budget-desc' | 'status';

export interface Trip {
  id: string;
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  budget: number;
  status: 'upcoming' | 'ongoing' | 'completed';
  images?: string[];
  createdBy?: string;
}

export class TripSortService {
  static sortTrips(trips: Trip[], sortBy: SortOption): Trip[] {
    const sortedTrips = [...trips];

    switch (sortBy) {
      case 'date-asc':
        return sortedTrips.sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());
      
      case 'date-desc':
        return sortedTrips.sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());
      
      case 'name-asc':
        return sortedTrips.sort((a, b) => a.title.localeCompare(b.title, 'vi'));
      
      case 'name-desc':
        return sortedTrips.sort((a, b) => b.title.localeCompare(a.title, 'vi'));
      
      case 'budget-asc':
        return sortedTrips.sort((a, b) => a.budget - b.budget);
      
      case 'budget-desc':
        return sortedTrips.sort((a, b) => b.budget - a.budget);
      
      case 'status':
        const statusPriority = { 'upcoming': 1, 'ongoing': 2, 'completed': 3 };
        return sortedTrips.sort((a, b) => statusPriority[a.status] - statusPriority[b.status]);
      
      default:
        return sortedTrips;
    }
  }

  static getSortOptions(): { value: SortOption; label: string; icon: string }[] {
    return [
      { value: 'date-asc', label: 'Ngày cũ nhất', icon: 'calendar-outline' },
      { value: 'date-desc', label: 'Ngày mới nhất', icon: 'calendar' },
      { value: 'name-asc', label: 'Tên A-Z', icon: 'text-outline' },
      { value: 'name-desc', label: 'Tên Z-A', icon: 'text' },
      { value: 'budget-asc', label: 'Ngân sách thấp', icon: 'trending-down' },
      { value: 'budget-desc', label: 'Ngân sách cao', icon: 'trending-up' },
      { value: 'status', label: 'Theo trạng thái', icon: 'list-outline' },
    ];
  }
}

export interface FilterOptions {
  status?: 'all' | 'upcoming' | 'ongoing' | 'completed';
  budgetRange?: { min: number; max: number };
  dateRange?: { start: string; end: string };
  destinations?: string[];
  searchText?: string;
}

export class TripFilterService {
  static filterTrips(trips: Trip[], filters: FilterOptions): Trip[] {
    let filtered = [...trips];

    // Filter by status
    if (filters.status && filters.status !== 'all') {
      filtered = filtered.filter(trip => trip.status === filters.status);
    }

    // Filter by budget range
    if (filters.budgetRange) {
      filtered = filtered.filter(trip => 
        trip.budget >= filters.budgetRange!.min && 
        trip.budget <= filters.budgetRange!.max
      );
    }

    // Filter by date range
    if (filters.dateRange) {
      filtered = filtered.filter(trip => {
        const tripStart = new Date(trip.startDate);
        const filterStart = new Date(filters.dateRange!.start);
        const filterEnd = new Date(filters.dateRange!.end);
        return tripStart >= filterStart && tripStart <= filterEnd;
      });
    }

    // Filter by destinations
    if (filters.destinations && filters.destinations.length > 0) {
      filtered = filtered.filter(trip =>
        filters.destinations!.some(dest => 
          trip.destination.toLowerCase().includes(dest.toLowerCase())
        )
      );
    }

    // Filter by search text
    if (filters.searchText && filters.searchText.trim()) {
      const searchLower = filters.searchText.toLowerCase().trim();
      filtered = filtered.filter(trip =>
        trip.title.toLowerCase().includes(searchLower) ||
        trip.destination.toLowerCase().includes(searchLower)
      );
    }

    return filtered;
  }

  static getBudgetRanges(): { label: string; min: number; max: number }[] {
    return [
      { label: 'Dưới 5 triệu', min: 0, max: 5000000 },
      { label: '5-10 triệu', min: 5000000, max: 10000000 },
      { label: '10-20 triệu', min: 10000000, max: 20000000 },
      { label: '20-50 triệu', min: 20000000, max: 50000000 },
      { label: 'Trên 50 triệu', min: 50000000, max: Infinity },
    ];
  }

  static getPopularDestinations(): string[] {
    return [
      'Hà Nội', 'TP.HCM', 'Đà Nẵng', 'Hội An', 'Nha Trang',
      'Phú Quốc', 'Hạ Long', 'Sapa', 'Đà Lạt', 'Vũng Tàu',
      'Huế', 'Cần Thơ', 'Phan Thiết', 'Quy Nhon', 'Tuy Hòa'
    ];
  }
}

export interface TripStats {
  totalTrips: number;
  totalBudget: number;
  averageBudget: number;
  statusCounts: {
    upcoming: number;
    ongoing: number;
    completed: number;
  };
  budgetByStatus: {
    upcoming: number;
    ongoing: number;
    completed: number;
  };
  popularDestinations: { destination: string; count: number }[];
}

export class TripAnalyticsService {
  static generateStats(trips: Trip[]): TripStats {
    const totalTrips = trips.length;
    const totalBudget = trips.reduce((sum, trip) => sum + trip.budget, 0);
    const averageBudget = totalTrips > 0 ? totalBudget / totalTrips : 0;

    const statusCounts = {
      upcoming: trips.filter(t => t.status === 'upcoming').length,
      ongoing: trips.filter(t => t.status === 'ongoing').length,
      completed: trips.filter(t => t.status === 'completed').length,
    };

    const budgetByStatus = {
      upcoming: trips.filter(t => t.status === 'upcoming').reduce((sum, t) => sum + t.budget, 0),
      ongoing: trips.filter(t => t.status === 'ongoing').reduce((sum, t) => sum + t.budget, 0),
      completed: trips.filter(t => t.status === 'completed').reduce((sum, t) => sum + t.budget, 0),
    };

    // Count destinations
    const destinationCounts: { [key: string]: number } = {};
    trips.forEach(trip => {
      destinationCounts[trip.destination] = (destinationCounts[trip.destination] || 0) + 1;
    });

    const popularDestinations = Object.entries(destinationCounts)
      .map(([destination, count]) => ({ destination, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return {
      totalTrips,
      totalBudget,
      averageBudget,
      statusCounts,
      budgetByStatus,
      popularDestinations,
    };
  }
}

export default { TripSortService, TripFilterService, TripAnalyticsService };