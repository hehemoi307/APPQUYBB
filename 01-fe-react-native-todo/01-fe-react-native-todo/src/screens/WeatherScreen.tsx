import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import WeatherService, { TravelWeatherInfo, WeatherForecast } from '../services/WeatherService';
import ToastService from '../services/ToastService';
import { Trip } from '../types';

interface WeatherScreenProps {
  trip: Trip;
  onClose: () => void;
}

export default function WeatherScreen({ trip, onClose }: WeatherScreenProps) {
  const { theme } = useTheme();
  const [weatherInfo, setWeatherInfo] = useState<TravelWeatherInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const styles = themedStyles(theme);

  useEffect(() => {
    loadWeatherInfo();
  }, []);

  const loadWeatherInfo = async () => {
    try {
      setLoading(true);
      const info = await WeatherService.getTravelWeatherInfo(trip.destination);
      setWeatherInfo(info);
    } catch (error) {
      ToastService.error('Không thể tải thông tin thời tiết', 'Lỗi');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadWeatherInfo();
    setRefreshing(false);
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    const days = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    return `${days[date.getDay()]} ${date.getDate()}/${date.getMonth() + 1}`;
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={theme.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Thời tiết</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.primary} />
          <Text style={styles.loadingText}>Đang tải thông tin thời tiết...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={theme.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Thời tiết - {trip.destination}</Text>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[theme.primary]}
            tintColor={theme.primary}
          />
        }
      >
        {weatherInfo && (
          <>
            {/* Current Weather */}
            <View style={styles.currentWeatherCard}>
              <View style={styles.currentWeatherHeader}>
                <Text style={styles.currentTemp}>{weatherInfo.current.temperature}°C</Text>
                <Text style={styles.weatherIcon}>
                  {WeatherService.getWeatherIcon(weatherInfo.current.icon)}
                </Text>
              </View>
              <Text style={styles.weatherDescription}>{weatherInfo.current.description}</Text>
              <Text style={styles.feelsLike}>Cảm giác như {weatherInfo.current.feelsLike}°C</Text>
              
              <View style={styles.weatherDetails}>
                <View style={styles.weatherDetailItem}>
                  <Ionicons name="water" size={16} color={theme.textSecondary} />
                  <Text style={styles.weatherDetailText}>{weatherInfo.current.humidity}%</Text>
                </View>
                <View style={styles.weatherDetailItem}>
                  <Ionicons name="speedometer" size={16} color={theme.textSecondary} />
                  <Text style={styles.weatherDetailText}>{weatherInfo.current.windSpeed} km/h</Text>
                </View>
                <View style={styles.weatherDetailItem}>
                  <Ionicons name="eye" size={16} color={theme.textSecondary} />
                  <Text style={styles.weatherDetailText}>{weatherInfo.current.visibility} km</Text>
                </View>
              </View>
            </View>

            {/* 7-Day Forecast */}
            <View style={styles.forecastCard}>
              <Text style={styles.sectionTitle}>Dự báo 7 ngày</Text>
              {weatherInfo.forecast.map((day: WeatherForecast, index: number) => (
                <View key={index} style={styles.forecastItem}>
                  <Text style={styles.forecastDate}>{formatDate(day.date)}</Text>
                  <Text style={styles.forecastIcon}>
                    {WeatherService.getWeatherIcon(day.icon)}
                  </Text>
                  <Text style={styles.forecastDescription}>{day.description}</Text>
                  <View style={styles.forecastTemps}>
                    <Text style={styles.tempMax}>{day.temperature.max}°</Text>
                    <Text style={styles.tempMin}>{day.temperature.min}°</Text>
                  </View>
                  {day.chanceOfRain > 0 && (
                    <View style={styles.rainChance}>
                      <Ionicons name="rainy" size={12} color={theme.primary} />
                      <Text style={styles.rainText}>{day.chanceOfRain}%</Text>
                    </View>
                  )}
                </View>
              ))}
            </View>

            {/* Recommendations */}
            {weatherInfo.recommendations.length > 0 && (
              <View style={styles.recommendationsCard}>
                <Text style={styles.sectionTitle}>Khuyến nghị</Text>
                {weatherInfo.recommendations.map((rec: string, index: number) => (
                  <View key={index} style={styles.recommendationItem}>
                    <Ionicons name="information-circle" size={16} color={theme.primary} />
                    <Text style={styles.recommendationText}>{rec}</Text>
                  </View>
                ))}
              </View>
            )}

            {/* Clothing Tips */}
            {weatherInfo.clothingTips.length > 0 && (
              <View style={styles.clothingCard}>
                <Text style={styles.sectionTitle}>Gợi ý trang phục</Text>
                {weatherInfo.clothingTips.map((tip: string, index: number) => (
                  <View key={index} style={styles.clothingItem}>
                    <Ionicons name="shirt" size={16} color={theme.secondary} />
                    <Text style={styles.clothingText}>{tip}</Text>
                  </View>
                ))}
              </View>
            )}

            {/* Activity Suggestions */}
            {weatherInfo.activitySuggestions.length > 0 && (
              <View style={styles.activitiesCard}>
                <Text style={styles.sectionTitle}>Hoạt động phù hợp</Text>
                {weatherInfo.activitySuggestions.map((activity: string, index: number) => (
                  <View key={index} style={styles.activityItem}>
                    <Ionicons name="play-circle" size={16} color={theme.success} />
                    <Text style={styles.activityText}>{activity}</Text>
                  </View>
                ))}
              </View>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const themedStyles = (theme: any) => StyleSheet.create({
  activitiesCard: {
    backgroundColor: theme.surface,
    borderLeftColor: theme.success,
    borderLeftWidth: 4,
    borderRadius: 12,
    marginBottom: 16,
    padding: 16,
  },
  activityItem: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    marginBottom: 8,
  },
  activityText: {
    color: theme.text,
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    marginLeft: 8,
  },
  backButton: {
    marginRight: 16,
  },
  clothingCard: {
    backgroundColor: theme.surface,
    borderLeftColor: theme.secondary,
    borderLeftWidth: 4,
    borderRadius: 12,
    marginBottom: 16,
    padding: 16,
  },
  clothingItem: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    marginBottom: 8,
  },
  clothingText: {
    color: theme.text,
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    marginLeft: 8,
  },
  container: {
    backgroundColor: theme.background,
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  currentTemp: {
    color: theme.text,
    fontSize: 48,
    fontWeight: 'bold',
  },
  currentWeatherCard: {
    backgroundColor: theme.surface,
    borderRadius: 12,
    elevation: 2,
    marginBottom: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  currentWeatherHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  feelsLike: {
    color: theme.textSecondary,
    fontSize: 14,
    marginBottom: 16,
  },
  forecastCard: {
    backgroundColor: theme.surface,
    borderRadius: 12,
    elevation: 2,
    marginBottom: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  forecastDate: {
    color: theme.textSecondary,
    fontSize: 12,
    width: 40,
  },
  forecastDescription: {
    color: theme.text,
    flex: 1,
    fontSize: 14,
    marginLeft: 8,
  },
  forecastIcon: {
    fontSize: 20,
    textAlign: 'center',
    width: 30,
  },
  forecastItem: {
    alignItems: 'center',
    borderBottomColor: theme.border,
    borderBottomWidth: 1,
    flexDirection: 'row',
    paddingVertical: 8,
  },
  forecastTemps: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  header: {
    alignItems: 'center',
    backgroundColor: theme.surface,
    borderBottomColor: theme.border,
    borderBottomWidth: 1,
    flexDirection: 'row',
    padding: 16,
    paddingTop: 50,
  },
  headerTitle: {
    color: theme.text,
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
  },
  loadingContainer: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  loadingText: {
    color: theme.textSecondary,
    fontSize: 16,
    marginTop: 16,
  },
  rainChance: {
    alignItems: 'center',
    flexDirection: 'row',
    marginLeft: 8,
  },
  rainText: {
    color: theme.primary,
    fontSize: 12,
    marginLeft: 2,
  },
  recommendationItem: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    marginBottom: 8,
  },
  recommendationText: {
    color: theme.text,
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    marginLeft: 8,
  },
  recommendationsCard: {
    backgroundColor: theme.surface,
    borderLeftColor: theme.primary,
    borderLeftWidth: 4,
    borderRadius: 12,
    marginBottom: 16,
    padding: 16,
  },
  sectionTitle: {
    color: theme.text,
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  tempMax: {
    color: theme.text,
    fontSize: 14,
    fontWeight: '600',
    marginRight: 4,
  },
  tempMin: {
    color: theme.textSecondary,
    fontSize: 14,
  },
  weatherDescription: {
    color: theme.text,
    fontSize: 18,
    marginBottom: 4,
    textTransform: 'capitalize',
  },
  weatherDetailItem: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  weatherDetailText: {
    color: theme.textSecondary,
    fontSize: 14,
    marginLeft: 4,
  },
  weatherDetails: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  weatherIcon: {
    fontSize: 48,
  },
});