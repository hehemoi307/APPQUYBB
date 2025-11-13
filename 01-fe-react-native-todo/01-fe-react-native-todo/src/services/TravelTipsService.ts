// Travel tips service with AI-powered suggestions
import { Trip } from '../types';

export interface TravelTip {
  id: string;
  category: TipCategory;
  title: string;
  content: string;
  priority: 'high' | 'medium' | 'low';
  applicableRegions: string[];
  season?: 'spring' | 'summer' | 'fall' | 'winter' | 'all';
  tags: string[];
  isPersonalized: boolean;
}

export type TipCategory = 
  | 'safety' 
  | 'budget' 
  | 'culture' 
  | 'food' 
  | 'transportation' 
  | 'accommodation' 
  | 'packing' 
  | 'photography' 
  | 'health' 
  | 'communication';

export interface PersonalizedTips {
  tips: TravelTip[];
  confidence: number;
  reasoning: string[];
}

export interface TravelAdvice {
  destination: string;
  generalTips: TravelTip[];
  personalizedTips: TravelTip[];
  emergencyInfo: EmergencyInfo;
  culturalEtiquette: CulturalTip[];
  localCustoms: string[];
}

export interface EmergencyInfo {
  policeNumber: string;
  ambulanceNumber: string;
  fireNumber: string;
  embassy?: string;
  importantAddresses: string[];
}

export interface CulturalTip {
  topic: string;
  description: string;
  doAndDont: {
    do: string[];
    dont: string[];
  };
}

export class TravelTipsService {
  private static tips: TravelTip[] = [
    // Safety Tips
    {
      id: 'safety_001',
      category: 'safety',
      title: 'Giữ an toàn tài sản cá nhân',
      content: 'Luôn cất giữ hộ chiếu, tiền mặt và thẻ tín dụng ở nơi an toàn. Nên chia nhỏ tiền ra nhiều chỗ khác nhau.',
      priority: 'high',
      applicableRegions: ['all'],
      season: 'all',
      tags: ['money', 'documents', 'security'],
      isPersonalized: false
    },
    {
      id: 'safety_002',
      category: 'safety',
      title: 'Thông tin liên lạc khẩn cấp',
      content: 'Lưu số điện thoại khẩn cấp của địa phương và đại sứ quán. Chia sẻ hành trình với gia đình.',
      priority: 'high',
      applicableRegions: ['all'],
      season: 'all',
      tags: ['emergency', 'contact', 'family'],
      isPersonalized: false
    },
    {
      id: 'safety_003',
      category: 'safety',
      title: 'An toàn giao thông',
      content: 'Luôn đội mũ bảo hiểm khi đi xe máy, tuân thủ luật giao thông địa phương và tránh di chuyển ban đêm ở vùng xa.',
      priority: 'high',
      applicableRegions: ['Vietnam', 'Thailand', 'Cambodia'],
      season: 'all',
      tags: ['traffic', 'motorbike', 'night'],
      isPersonalized: false
    },

    // Budget Tips
    {
      id: 'budget_001',
      category: 'budget',
      title: 'Mặc cả giá cả',
      content: 'Ở các chợ truyền thống, việc mặc cả là bình thường. Bắt đầu với 50% giá đưa ra và thương lượng.',
      priority: 'medium',
      applicableRegions: ['Vietnam', 'Thailand', 'India'],
      season: 'all',
      tags: ['bargaining', 'market', 'price'],
      isPersonalized: false
    },
    {
      id: 'budget_002',
      category: 'budget',
      title: 'Ăn uống tiết kiệm',
      content: 'Thử các món ăn đường phố và quán ăn địa phương thay vì nhà hàng du lịch để tiết kiệm và trải nghiệm văn hóa.',
      priority: 'medium',
      applicableRegions: ['all'],
      season: 'all',
      tags: ['street_food', 'local', 'authentic'],
      isPersonalized: false
    },

    // Culture Tips
    {
      id: 'culture_001',
      category: 'culture',
      title: 'Tôn trọng trang phục khi vào chùa',
      content: 'Khi tham quan chùa chiền, cần mặc quần áo kín đáo, cởi giày trước khi vào và tránh chỉ tay vào tượng Phật.',
      priority: 'high',
      applicableRegions: ['Vietnam', 'Thailand', 'Cambodia', 'Myanmar'],
      season: 'all',
      tags: ['temple', 'dress_code', 'respect'],
      isPersonalized: false
    },
    {
      id: 'culture_002',
      category: 'culture',
      title: 'Chào hỏi theo phong tục địa phương',
      content: 'Học cách chào hỏi cơ bản bằng tiếng địa phương. Ở Việt Nam, có thể cúi đầu nhẹ khi chào.',
      priority: 'medium',
      applicableRegions: ['Vietnam'],
      season: 'all',
      tags: ['greeting', 'language', 'respect'],
      isPersonalized: false
    },

    // Food Tips
    {
      id: 'food_001',
      category: 'food',
      title: 'Thử món ăn đặc sản địa phương',
      content: 'Mỗi vùng miền có những món ăn đặc trưng riêng. Hãy hỏi người địa phương về món nào nên thử.',
      priority: 'medium',
      applicableRegions: ['all'],
      season: 'all',
      tags: ['specialty', 'local_food', 'recommendation'],
      isPersonalized: false
    },
    {
      id: 'food_002',
      category: 'food',
      title: 'Cẩn thận với đồ ăn sống',
      content: 'Nếu dạ dày nhạy cảm, nên tránh ăn sống hoặc đảm bảo thực phẩm tươi và nơi bán uy tín.',
      priority: 'high',
      applicableRegions: ['all'],
      season: 'all',
      tags: ['raw_food', 'stomach', 'health'],
      isPersonalized: true
    },

    // Transportation Tips
    {
      id: 'transport_001',
      category: 'transportation',
      title: 'Sử dụng app đặt xe',
      content: 'Các ứng dụng như Grab, Gojek giúp di chuyển an toàn và minh bạch về giá cả.',
      priority: 'medium',
      applicableRegions: ['Vietnam', 'Thailand', 'Singapore'],
      season: 'all',
      tags: ['app', 'taxi', 'grab'],
      isPersonalized: false
    },

    // Accommodation Tips
    {
      id: 'accommodation_001',
      category: 'accommodation',
      title: 'Đọc đánh giá trước khi đặt phòng',
      content: 'Kiểm tra đánh giá gần đây trên nhiều nền tảng và chú ý đến vị trí, sạch sẽ, và dịch vụ.',
      priority: 'medium',
      applicableRegions: ['all'],
      season: 'all',
      tags: ['review', 'booking', 'research'],
      isPersonalized: false
    },

    // Packing Tips
    {
      id: 'packing_001',
      category: 'packing',
      title: 'Mang thuốc cần thiết',
      content: 'Chuẩn bị thuốc cơ bản như thuốc đau đầu, thuốc tiêu hóa, thuốc cảm cúm và băng cá nhân.',
      priority: 'high',
      applicableRegions: ['all'],
      season: 'all',
      tags: ['medicine', 'health', 'first_aid'],
      isPersonalized: false
    },
    {
      id: 'packing_002',
      category: 'packing',
      title: 'Quần áo phù hợp thời tiết',
      content: 'Kiểm tra dự báo thời tiết và chuẩn bị quần áo phù hợp. Luôn mang theo áo mưa dự phòng.',
      priority: 'medium',
      applicableRegions: ['all'],
      season: 'all',
      tags: ['weather', 'clothes', 'preparation'],
      isPersonalized: false
    }
  ];

  static getAllTips(): TravelTip[] {
    return this.tips;
  }

  static getTipsByCategory(category: TipCategory): TravelTip[] {
    return this.tips.filter(tip => tip.category === category);
  }

  static getTipsForDestination(destination: string): TravelTip[] {
    return this.tips.filter(tip => 
      tip.applicableRegions.includes('all') || 
      tip.applicableRegions.some(region => 
        destination.toLowerCase().includes(region.toLowerCase())
      )
    );
  }

  static getPersonalizedTips(trip: Trip): PersonalizedTips {
    const personalizedTips: TravelTip[] = [];
    const reasoning: string[] = [];

    // Analyze trip characteristics
    const destination = trip.destination.toLowerCase();
    const budget = trip.budget || 0;
    const duration = this.calculateTripDuration(trip.startDate.toISOString(), trip.endDate.toISOString());
    const season = this.getSeason(trip.startDate.toISOString());

    // Budget-based recommendations
    if (budget < 1000000) { // Low budget
      const budgetTips = this.getTipsByCategory('budget');
      personalizedTips.push(...budgetTips);
      reasoning.push('Đưa ra các tip tiết kiệm chi phí do ngân sách hạn chế');
    }

    // Duration-based recommendations
    if (duration <= 3) { // Short trip
      const quickTips = this.tips.filter(tip => 
        tip.tags.includes('quick') || tip.priority === 'high'
      );
      personalizedTips.push(...quickTips);
      reasoning.push('Tập trung vào những tip quan trọng nhất cho chuyến đi ngắn');
    }

    // Destination-based recommendations
    const destinationTips = this.getTipsForDestination(destination);
    personalizedTips.push(...destinationTips);
    reasoning.push(`Các tip đặc biệt cho điểm đến ${trip.destination}`);

    // Season-based recommendations
    const seasonTips = this.tips.filter(tip => 
      tip.season === season || tip.season === 'all'
    );
    personalizedTips.push(...seasonTips);
    reasoning.push(`Các tip phù hợp với mùa ${season}`);

    // Remove duplicates and limit to top 10
    const uniqueTips = personalizedTips.filter((tip, index, self) =>
      index === self.findIndex(t => t.id === tip.id)
    ).slice(0, 10);

    // Calculate confidence based on how many factors we used
    const confidence = Math.min(95, 60 + (reasoning.length * 10));

    return {
      tips: uniqueTips,
      confidence,
      reasoning
    };
  }

  static getTravelAdvice(destination: string): TravelAdvice {
    const generalTips = this.getTipsForDestination(destination);
    
    // Generate emergency info based on destination
    const emergencyInfo = this.getEmergencyInfo(destination);
    
    // Generate cultural etiquette
    const culturalEtiquette = this.getCulturalEtiquette(destination);
    
    // Generate local customs
    const localCustoms = this.getLocalCustoms(destination);

    return {
      destination,
      generalTips,
      personalizedTips: [],
      emergencyInfo,
      culturalEtiquette,
      localCustoms
    };
  }

  private static calculateTripDuration(startDate: string, endDate: string): number {
    const start = new Date(startDate);
    const end = new Date(endDate);
    return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  }

  private static getSeason(date: string): 'spring' | 'summer' | 'fall' | 'winter' {
    const month = new Date(date).getMonth() + 1;
    if (month >= 3 && month <= 5) return 'spring';
    if (month >= 6 && month <= 8) return 'summer';
    if (month >= 9 && month <= 11) return 'fall';
    return 'winter';
  }

  private static getEmergencyInfo(destination: string): EmergencyInfo {
    const destinationLower = destination.toLowerCase();
    
    if (destinationLower.includes('vietnam') || destinationLower.includes('việt nam')) {
      return {
        policeNumber: '113',
        ambulanceNumber: '115',
        fireNumber: '114',
        importantAddresses: [
          'Bệnh viện Bạch Mai - 78 Giải Phóng, Hà Nội',
          'Bệnh viện Chợ Rẫy - 201B Nguyễn Chí Thanh, TP.HCM'
        ]
      };
    }

    // Default emergency info
    return {
      policeNumber: '911',
      ambulanceNumber: '911',
      fireNumber: '911',
      importantAddresses: [
        'Kiểm tra thông tin cụ thể tại lãnh sự quán hoặc du lịch địa phương'
      ]
    };
  }

  private static getCulturalEtiquette(destination: string): CulturalTip[] {
    const destinationLower = destination.toLowerCase();
    
    if (destinationLower.includes('vietnam') || destinationLower.includes('việt nam')) {
      return [
        {
          topic: 'Chào hỏi',
          description: 'Người Việt Nam thường chào nhau bằng cách cúi đầu nhẹ hoặc bắt tay',
          doAndDont: {
            do: [
              'Cúi đầu nhẹ khi chào người lớn tuổi',
              'Dùng hai tay khi nhận danh thiếp',
              'Nói "Xin chào" khi gặp gỡ'
            ],
            dont: [
              'Chỉ tay vào người khác',
              'Chạm vào đầu trẻ em',
              'La hét nơi công cộng'
            ]
          }
        },
        {
          topic: 'Ăn uống',
          description: 'Văn hóa ăn uống Việt Nam có nhiều nghi thức truyền thống',
          doAndDont: {
            do: [
              'Đợi người lớn tuổi ăn trước',
              'Dùng đũa đúng cách',
              'Khen ngợi món ăn'
            ],
            dont: [
              'Cắm đũa thẳng vào bát cơm',
              'Ăn hết sạch đĩa (có thể hiểu là chưa đủ ăn)',
              'Từ chối hoàn toàn khi được mời'
            ]
          }
        }
      ];
    }

    return [
      {
        topic: 'Tôn trọng văn hóa địa phương',
        description: 'Mỗi nơi có những phong tục riêng cần được tôn trọng',
        doAndDont: {
          do: [
            'Tìm hiểu trước về văn hóa địa phương',
            'Quan sát và học hỏi từ người dân',
            'Hỏi trước khi chụp ảnh người khác'
          ],
          dont: [
            'Phê phán văn hóa địa phương',
            'Mặc quần áo không phù hợp',
            'Làm ồn ào nơi công cộng'
          ]
        }
      }
    ];
  }

  private static getLocalCustoms(destination: string): string[] {
    const destinationLower = destination.toLowerCase();
    
    if (destinationLower.includes('vietnam') || destinationLower.includes('việt nam')) {
      return [
        'Cởi giày trước khi vào nhà',
        'Không chỉ tay vào người khác, đặc biệt là người lớn tuổi',
        'Tặng quà bằng hai tay và nhận quà bằng hai tay',
        'Không mặc quần áo hở hang khi vào chùa',
        'Uống bia/rượu trong các dịp lễ hội là phổ biến',
        'Mặc cả giá cả ở chợ là điều bình thường',
        'Để tiền tip không bắt buộc nhưng được đánh giá cao'
      ];
    }

    return [
      'Tìm hiểu về phong tục địa phương trước khi đến',
      'Tôn trọng các nghi lễ tôn giáo',
      'Học một vài từ cơ bản bằng tiếng địa phương',
      'Quan sát cách người dân địa phương ứng xử'
    ];
  }

  static searchTips(query: string): TravelTip[] {
    const searchTerms = query.toLowerCase().split(' ');
    
    return this.tips.filter(tip => {
      const searchContent = `${tip.title} ${tip.content} ${tip.tags.join(' ')}`.toLowerCase();
      return searchTerms.some(term => searchContent.includes(term));
    });
  }

  static addCustomTip(tip: Omit<TravelTip, 'id'>): TravelTip {
    const newTip: TravelTip = {
      ...tip,
      id: `custom_${Date.now()}`,
    };
    
    this.tips.push(newTip);
    return newTip;
  }

  static rateTip(tipId: string, rating: number): void {
    // In a real app, this would update the tip rating in the database
    console.log(`Rated tip ${tipId} with ${rating} stars`);
  }
}

export default TravelTipsService;