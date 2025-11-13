// Weather service using OpenWeatherMap API
// Bạn cần đăng ký API key tại https://openweathermap.org/api

const WEATHER_API_KEY = 'your-openweather-api-key'; // Replace with your actual API key
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

export interface WeatherData {
  location: string;
  temperature: number;
  description: string;
  icon: string;
  humidity: number;
  windSpeed: number;
  pressure: number;
  visibility: number;
  feelsLike: number;
}

export interface WeatherForecast {
  date: string;
  temperature: {
    min: number;
    max: number;
  };
  description: string;
  icon: string;
  humidity: number;
  windSpeed: number;
  chanceOfRain: number;
}

export interface TravelWeatherInfo {
  current: WeatherData;
  forecast: WeatherForecast[];
  recommendations: string[];
  clothingTips: string[];
  activitySuggestions: string[];
}

export class WeatherService {
  // Mock weather data for demo (remove when using real API)
  private static getMockWeatherData(location: string): WeatherData {
    const mockData = {
      'Hà Nội': {
        temperature: 28,
        description: 'Nắng ít mây',
        icon: '01d',
        humidity: 65,
        windSpeed: 12,
        pressure: 1013,
        visibility: 10,
        feelsLike: 31
      },
      'TP.HCM': {
        temperature: 32,
        description: 'Nắng nóng',
        icon: '01d',
        humidity: 78,
        windSpeed: 8,
        pressure: 1009,
        visibility: 8,
        feelsLike: 36
      },
      'Đà Nẵng': {
        temperature: 30,
        description: 'Có mưa rào',
        icon: '10d',
        humidity: 85,
        windSpeed: 15,
        pressure: 1008,
        visibility: 6,
        feelsLike: 34
      }
    };

    return {
      location,
      ...(mockData[location as keyof typeof mockData] || mockData['Hà Nội'])
    };
  }

  private static getMockForecast(location: string): WeatherForecast[] {
    const forecast: WeatherForecast[] = [];
    const today = new Date();

    for (let i = 1; i <= 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      
      forecast.push({
        date: date.toISOString().split('T')[0],
        temperature: {
          min: Math.floor(Math.random() * 10) + 22,
          max: Math.floor(Math.random() * 10) + 28,
        },
        description: ['Nắng', 'Nhiều mây', 'Mưa nhỏ', 'Nắng ít mây'][Math.floor(Math.random() * 4)],
        icon: ['01d', '02d', '10d', '03d'][Math.floor(Math.random() * 4)],
        humidity: Math.floor(Math.random() * 30) + 60,
        windSpeed: Math.floor(Math.random() * 15) + 5,
        chanceOfRain: Math.floor(Math.random() * 100),
      });
    }

    return forecast;
  }

  static async getCurrentWeather(location: string): Promise<WeatherData> {
    try {
      // For demo purposes, return mock data
      return this.getMockWeatherData(location);

      // Uncomment below when using real API
      /*
      const response = await fetch(
        `${BASE_URL}/weather?q=${encodeURIComponent(location)}&appid=${WEATHER_API_KEY}&units=metric&lang=vi`
      );

      if (!response.ok) {
        throw new Error('Weather data not found');
      }

      const data = await response.json();

      return {
        location: data.name,
        temperature: Math.round(data.main.temp),
        description: data.weather[0].description,
        icon: data.weather[0].icon,
        humidity: data.main.humidity,
        windSpeed: Math.round(data.wind.speed * 3.6), // m/s to km/h
        pressure: data.main.pressure,
        visibility: data.visibility / 1000, // meters to km
        feelsLike: Math.round(data.main.feels_like),
      };
      */
    } catch (error) {
      console.error('Error fetching weather:', error);
      throw new Error('Không thể lấy dữ liệu thời tiết');
    }
  }

  static async getWeatherForecast(location: string, days: number = 7): Promise<WeatherForecast[]> {
    try {
      // For demo purposes, return mock data
      return this.getMockForecast(location);

      // Uncomment below when using real API
      /*
      const response = await fetch(
        `${BASE_URL}/forecast?q=${encodeURIComponent(location)}&appid=${WEATHER_API_KEY}&units=metric&lang=vi&cnt=${days * 8}`
      );

      if (!response.ok) {
        throw new Error('Forecast data not found');
      }

      const data = await response.json();

      // Process forecast data (OpenWeather returns 3-hour intervals)
      const dailyForecasts: { [key: string]: any[] } = {};
      
      data.list.forEach((item: any) => {
        const date = item.dt_txt.split(' ')[0];
        if (!dailyForecasts[date]) {
          dailyForecasts[date] = [];
        }
        dailyForecasts[date].push(item);
      });

      return Object.entries(dailyForecasts).map(([date, forecasts]) => {
        const temps = forecasts.map(f => f.main.temp);
        const humidity = forecasts.reduce((sum, f) => sum + f.main.humidity, 0) / forecasts.length;
        const windSpeed = forecasts.reduce((sum, f) => sum + f.wind.speed, 0) / forecasts.length;
        const rainChance = Math.max(...forecasts.map(f => (f.pop || 0) * 100));

        return {
          date,
          temperature: {
            min: Math.round(Math.min(...temps)),
            max: Math.round(Math.max(...temps)),
          },
          description: forecasts[Math.floor(forecasts.length / 2)].weather[0].description,
          icon: forecasts[Math.floor(forecasts.length / 2)].weather[0].icon,
          humidity: Math.round(humidity),
          windSpeed: Math.round(windSpeed * 3.6),
          chanceOfRain: Math.round(rainChance),
        };
      }).slice(0, days);
      */
    } catch (error) {
      console.error('Error fetching forecast:', error);
      throw new Error('Không thể lấy dự báo thời tiết');
    }
  }

  static async getTravelWeatherInfo(location: string): Promise<TravelWeatherInfo> {
    try {
      const current = await this.getCurrentWeather(location);
      const forecast = await this.getWeatherForecast(location, 7);

      const recommendations = this.generateRecommendations(current, forecast);
      const clothingTips = this.generateClothingTips(current);
      const activitySuggestions = this.generateActivitySuggestions(current, forecast);

      return {
        current,
        forecast,
        recommendations,
        clothingTips,
        activitySuggestions,
      };
    } catch (error) {
      console.error('Error getting travel weather info:', error);
      throw error;
    }
  }

  private static generateRecommendations(current: WeatherData, forecast: WeatherForecast[]): string[] {
    const recommendations: string[] = [];

    // Temperature recommendations
    if (current.temperature > 35) {
      recommendations.push('Thời tiết rất nóng, hạn chế hoạt động ngoài trời vào giữa trưa');
    } else if (current.temperature > 30) {
      recommendations.push('Thời tiết nóng, nên mang theo nước uống và kem chống nắng');
    } else if (current.temperature < 15) {
      recommendations.push('Thời tiết lạnh, nên mặc ấm và mang theo áo khoác');
    }

    // Humidity recommendations
    if (current.humidity > 80) {
      recommendations.push('Độ ẩm cao, có thể cảm thấy oi bức và khó chịu');
    }

    // Rain recommendations
    const rainDays = forecast.filter(day => day.chanceOfRain > 60).length;
    if (rainDays >= 3) {
      recommendations.push('Dự báo có mưa nhiều ngày, nên chuẩn bị áo mưa và ô');
    } else if (rainDays >= 1) {
      recommendations.push('Có thể có mưa, nên mang theo ô dự phòng');
    }

    // Wind recommendations
    if (current.windSpeed > 25) {
      recommendations.push('Gió mạnh, cần cẩn thận khi tham gia hoạt động ngoài trời');
    }

    return recommendations;
  }

  private static generateClothingTips(current: WeatherData): string[] {
    const tips: string[] = [];

    if (current.temperature > 30) {
      tips.push('Quần áo nhẹ, thoáng mát màu sáng');
      tips.push('Nón/mũ chống nắng');
      tips.push('Kính râm bảo vệ mắt');
    } else if (current.temperature > 20) {
      tips.push('Quần áo mùa hè, có thể mang áo khoác nhẹ');
      tips.push('Giày thoáng khí');
    } else {
      tips.push('Quần áo ấm, áo khoác dày');
      tips.push('Giày bốt hoặc giày kín');
      tips.push('Khăn quàng cổ và găng tay nếu cần');
    }

    if (current.humidity > 75) {
      tips.push('Chọn vải cotton thoáng mát');
      tips.push('Tránh quần áo bó sát');
    }

    return tips;
  }

  private static generateActivitySuggestions(current: WeatherData, forecast: WeatherForecast[]): string[] {
    const suggestions: string[] = [];

    // Based on current weather
    if (current.temperature >= 25 && current.temperature <= 32 && current.description.includes('nắng')) {
      suggestions.push('Hoạt động ngoài trời: tham quan, chụp ảnh');
      suggestions.push('Thể thao nước: bơi lội, lặn biển');
    }

    if (current.description.includes('mưa')) {
      suggestions.push('Hoạt động trong nhà: bảo tàng, shopping mall');
      suggestions.push('Thưởng thức ẩm thực địa phương');
      suggestions.push('Massage, spa thư giãn');
    }

    if (current.temperature < 20) {
      suggestions.push('Thưởng thức đồ uống nóng');
      suggestions.push('Tham quan điểm văn hóa trong nhà');
      suggestions.push('Chụp ảnh phong cảnh mùa đông');
    }

    // Based on forecast
    const sunnyDays = forecast.filter(day => day.description.includes('nắng')).length;
    if (sunnyDays >= 5) {
      suggestions.push('Lên kế hoạch các hoạt động ngoài trời');
      suggestions.push('Tour tham quan thiên nhiên');
    }

    return suggestions;
  }

  static getWeatherIcon(iconCode: string): string {
    const iconMap: { [key: string]: string } = {
      '01d': '☀️', '01n': '🌙',
      '02d': '⛅', '02n': '☁️',
      '03d': '☁️', '03n': '☁️',
      '04d': '☁️', '04n': '☁️',
      '09d': '🌦️', '09n': '🌧️',
      '10d': '🌦️', '10n': '🌧️',
      '11d': '⛈️', '11n': '⛈️',
      '13d': '❄️', '13n': '❄️',
      '50d': '🌫️', '50n': '🌫️',
    };

    return iconMap[iconCode] || '🌤️';
  }
}

export default WeatherService;