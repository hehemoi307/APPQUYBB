export interface TripTemplate {
  id: string;
  name: string;
  description: string;
  duration: number; // days
  estimatedBudget: number;
  category: 'beach' | 'mountain' | 'city' | 'adventure' | 'cultural' | 'business';
  activities: string[];
  packingList: string[];
  budgetBreakdown: {
    accommodation: number;
    food: number;
    transportation: number;
    activities: number;
    shopping: number;
  };
  bestMonths: number[]; // 1-12
  image: string;
}

export const tripTemplates: TripTemplate[] = [
  {
    id: 'beach-vacation',
    name: 'Kỳ nghỉ biển',
    description: 'Thư giãn tại bãi biển với các hoạt động dưới nước',
    duration: 5,
    estimatedBudget: 8000000,
    category: 'beach',
    activities: [
      'Tắm biển và tắm nắng',
      'Lặn snorkeling',
      'Chèo kayak',
      'Volleyball bãi biển',
      'Xem hoàng hôn',
      'Thưởng thức hải sản tươi'
    ],
    packingList: [
      'Đồ bơi',
      'Kem chống nắng SPF 50+',
      'Kính râm',
      'Nón/mũ rộng vành',
      'Dép xỏ ngón',
      'Quần áo mùa hè',
      'Camera chống nước',
      'Thuốc say sóng'
    ],
    budgetBreakdown: {
      accommodation: 40,
      food: 25,
      transportation: 20,
      activities: 10,
      shopping: 5
    },
    bestMonths: [4, 5, 6, 7, 8, 9],
    image: '🏖️'
  },
  {
    id: 'mountain-trekking',
    name: 'Trekking núi non',
    description: 'Khám phá thiên nhiên và chinh phục đỉnh núi',
    duration: 4,
    estimatedBudget: 6000000,
    category: 'mountain',
    activities: [
      'Trekking và hiking',
      'Cắm trại qua đêm',
      'Chụp ảnh phong cảnh',
      'Quan sát động vật hoang dã',
      'Thưởng thức ẩm thực địa phương',
      'Học văn hóa dân tộc'
    ],
    packingList: [
      'Giày trekking chống trượt',
      'Ba lô leo núi',
      'Áo khoác chống gió/mưa',
      'Quần áo ấm',
      'Đèn pin/đèn đội đầu',
      'Túi ngủ',
      'Thuốc sơ cứu',
      'Nước uống và thức ăn khô'
    ],
    budgetBreakdown: {
      accommodation: 30,
      food: 30,
      transportation: 25,
      activities: 10,
      shopping: 5
    },
    bestMonths: [3, 4, 10, 11],
    image: '🏔️'
  },
  {
    id: 'city-exploration',
    name: 'Khám phá thành phố',
    description: 'Tham quan văn hóa, ẩm thực và mua sắm trong thành phố',
    duration: 3,
    estimatedBudget: 12000000,
    category: 'city',
    activities: [
      'Tham quan bảo tàng và di tích',
      'Thử ẩm thực đường phố',
      'Mua sắm tại chợ và mall',
      'Ngắm kiến trúc đô thị',
      'Đi bộ phố cổ',
      'Trải nghiệm cuộc sống về đêm'
    ],
    packingList: [
      'Giày đi bộ thoải mái',
      'Quần áo lịch sự',
      'Túi đeo chéo an toàn',
      'Power bank',
      'Bản đồ/ứng dụng navigation',
      'Ví tiền mặt',
      'Camera',
      'Ô dù nhỏ gọn'
    ],
    budgetBreakdown: {
      accommodation: 35,
      food: 30,
      transportation: 15,
      activities: 15,
      shopping: 5
    },
    bestMonths: [1, 2, 3, 10, 11, 12],
    image: '🏙️'
  },
  {
    id: 'adventure-sports',
    name: 'Thể thao mạo hiểm',
    description: 'Trải nghiệm các môn thể thao cực hạn và mạo hiểm',
    duration: 6,
    estimatedBudget: 15000000,
    category: 'adventure',
    activities: [
      'Bungee jumping',
      'Zipline qua rừng',
      'Rock climbing',
      'Rafting sông',
      'Skydiving',
      'Motocross địa hình'
    ],
    packingList: [
      'Giày thể thao chuyên dụng',
      'Quần áo thể thao',
      'Găng tay bảo hộ',
      'Mũ bảo hiểm cá nhân',
      'Kem chống nắng chống nước',
      'Bảo hiểm thể thao',
      'Thuốc sơ cứu đầy đủ',
      'GoPro/action camera'
    ],
    budgetBreakdown: {
      accommodation: 30,
      food: 25,
      transportation: 20,
      activities: 20,
      shopping: 5
    },
    bestMonths: [4, 5, 6, 7, 8, 9],
    image: '🚵'
  },
  {
    id: 'cultural-heritage',
    name: 'Du lịch văn hóa',
    description: 'Khám phá di sản văn hóa và lịch sử',
    duration: 7,
    estimatedBudget: 10000000,
    category: 'cultural',
    activities: [
      'Tham quan đền chùa cổ',
      'Xem múa rối nước',
      'Học làm gốm truyền thống',
      'Thưởng thức ẩm thực cung đình',
      'Tham gia lễ hội địa phương',
      'Ghé thăm làng nghề'
    ],
    packingList: [
      'Quần áo lịch sự che kín',
      'Giày dép tháo dễ dàng',
      'Máy ảnh có flash',
      'Sổ tay ghi chép',
      'Tiền lẻ để cúng',
      'Khăn ướt/giấy ướt',
      'Thuốc đau đầu',
      'Sách guide du lịch'
    ],
    budgetBreakdown: {
      accommodation: 35,
      food: 25,
      transportation: 20,
      activities: 15,
      shopping: 5
    },
    bestMonths: [1, 2, 3, 4, 10, 11, 12],
    image: '🏛️'
  },
  {
    id: 'business-trip',
    name: 'Chuyến công tác',
    description: 'Chuyến đi kết hợp công việc và thư giãn',
    duration: 3,
    estimatedBudget: 20000000,
    category: 'business',
    activities: [
      'Họp với đối tác',
      'Tham dự hội thảo',
      'Networking events',
      'Ăn tối kinh doanh',
      'Thư giãn tại spa',
      'Golf/thể thao'
    ],
    packingList: [
      'Suit và áo sơ mi',
      'Giày tây chính thức',
      'Laptop và phụ kiện',
      'Danh thiếp',
      'Túi xách công sở',
      'Đồng hồ đẹp',
      'Quà tặng đối tác',
      'Thuốc đau đầu/vitamin'
    ],
    budgetBreakdown: {
      accommodation: 45,
      food: 25,
      transportation: 15,
      activities: 10,
      shopping: 5
    },
    bestMonths: [1, 2, 3, 4, 5, 9, 10, 11, 12],
    image: '💼'
  }
];

export class TripTemplateService {
  static getAllTemplates(): TripTemplate[] {
    return tripTemplates;
  }

  static getTemplateById(id: string): TripTemplate | undefined {
    return tripTemplates.find(template => template.id === id);
  }

  static getTemplatesByCategory(category: TripTemplate['category']): TripTemplate[] {
    return tripTemplates.filter(template => template.category === category);
  }

  static getTemplatesByDuration(minDays: number, maxDays: number): TripTemplate[] {
    return tripTemplates.filter(
      template => template.duration >= minDays && template.duration <= maxDays
    );
  }

  static getTemplatesByBudget(maxBudget: number): TripTemplate[] {
    return tripTemplates.filter(template => template.estimatedBudget <= maxBudget);
  }

  static getTemplatesForMonth(month: number): TripTemplate[] {
    return tripTemplates.filter(template => template.bestMonths.includes(month));
  }

  static createTripFromTemplate(template: TripTemplate, customizations?: {
    title?: string;
    destination?: string;
    startDate?: string;
    budget?: number;
  }) {
    const currentDate = new Date();
    const endDate = new Date(currentDate);
    endDate.setDate(currentDate.getDate() + template.duration);

    return {
      title: customizations?.title || `${template.name} - ${customizations?.destination || 'Điểm đến'}`,
      destination: customizations?.destination || 'Cần chọn điểm đến',
      startDate: customizations?.startDate || currentDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0],
      budget: customizations?.budget || template.estimatedBudget,
      templateId: template.id,
      activities: [...template.activities],
      packingList: [...template.packingList],
      budgetBreakdown: { ...template.budgetBreakdown }
    };
  }
}

export default TripTemplateService;