import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  FlatList
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import TravelTipsService, { TravelTip, TipCategory, PersonalizedTips } from '../services/TravelTipsService';
import { Trip } from '../types';

interface TravelTipsScreenProps {
  trip?: Trip;
  onClose: () => void;
}

export default function TravelTipsScreen({ trip, onClose }: TravelTipsScreenProps) {
  const { theme } = useTheme();
  const [selectedCategory, setSelectedCategory] = useState<TipCategory | 'all' | 'personalized'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [tips, setTips] = useState<TravelTip[]>([]);
  const [personalizedTips, setPersonalizedTips] = useState<PersonalizedTips | null>(null);

  const styles = themedStyles(theme);

  const categories: { key: TipCategory | 'all' | 'personalized'; name: string; icon: string }[] = [
    { key: 'all', name: 'Tất cả', icon: 'grid-outline' },
    { key: 'personalized', name: 'Cá nhân hóa', icon: 'person-outline' },
    { key: 'safety', name: 'An toàn', icon: 'shield-outline' },
    { key: 'budget', name: 'Ngân sách', icon: 'wallet-outline' },
    { key: 'culture', name: 'Văn hóa', icon: 'library-outline' },
    { key: 'food', name: 'Ẩm thực', icon: 'restaurant-outline' },
    { key: 'transportation', name: 'Di chuyển', icon: 'car-outline' },
    { key: 'accommodation', name: 'Lưu trú', icon: 'bed-outline' },
    { key: 'packing', name: 'Hành lý', icon: 'bag-outline' },
    { key: 'photography', name: 'Chụp ảnh', icon: 'camera-outline' },
    { key: 'health', name: 'Sức khỏe', icon: 'fitness-outline' },
    { key: 'communication', name: 'Giao tiếp', icon: 'chatbubbles-outline' }
  ];

  useEffect(() => {
    loadTips();
    if (trip) {
      loadPersonalizedTips();
    }
  }, [selectedCategory, searchQuery]);

  const loadTips = () => {
    let filteredTips: TravelTip[] = [];

    if (selectedCategory === 'all') {
      filteredTips = TravelTipsService.getAllTips();
    } else if (selectedCategory === 'personalized' && personalizedTips) {
      filteredTips = personalizedTips.tips;
    } else if (selectedCategory !== 'personalized') {
      filteredTips = TravelTipsService.getTipsByCategory(selectedCategory as TipCategory);
    }

    if (searchQuery.trim()) {
      filteredTips = TravelTipsService.searchTips(searchQuery);
    }

    // Sort by priority
    filteredTips.sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });

    setTips(filteredTips);
  };

  const loadPersonalizedTips = async () => {
    if (trip) {
      const personalizedData = TravelTipsService.getPersonalizedTips(trip);
      setPersonalizedTips(personalizedData);
    }
  };

  const getPriorityColor = (priority: string): string => {
    switch (priority) {
      case 'high': return theme.error;
      case 'medium': return theme.warning;
      case 'low': return theme.success;
      default: return theme.textSecondary;
    }
  };

  const getPriorityText = (priority: string): string => {
    switch (priority) {
      case 'high': return 'Quan trọng';
      case 'medium': return 'Trung bình';
      case 'low': return 'Thấp';
      default: return '';
    }
  };

  const renderTipCard = ({ item }: { item: TravelTip }) => (
    <View style={styles.tipCard}>
      <View style={styles.tipHeader}>
        <Text style={styles.tipTitle}>{item.title}</Text>
        <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(item.priority) }]}>
          <Text style={styles.priorityText}>{getPriorityText(item.priority)}</Text>
        </View>
      </View>
      
      <Text style={styles.tipContent}>{item.content}</Text>
      
      <View style={styles.tipFooter}>
        <View style={styles.tipTags}>
          {item.tags.slice(0, 3).map((tag, index) => (
            <View key={index} style={styles.tag}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
        </View>
        
        {item.isPersonalized && (
          <View style={styles.personalizedBadge}>
            <Ionicons name="person" size={12} color={theme.primary} />
            <Text style={styles.personalizedText}>Cá nhân hóa</Text>
          </View>
        )}
      </View>
    </View>
  );

  const renderCategoryButton = (category: { key: TipCategory | 'all' | 'personalized'; name: string; icon: string }) => (
    <TouchableOpacity
      key={category.key}
      style={[
        styles.categoryButton,
        selectedCategory === category.key && styles.categoryButtonActive
      ]}
      onPress={() => setSelectedCategory(category.key)}
    >
      <Ionicons
        name={category.icon as any}
        size={16}
        color={selectedCategory === category.key ? theme.surface : theme.text}
      />
      <Text style={[
        styles.categoryText,
        selectedCategory === category.key && styles.categoryTextActive
      ]}>
        {category.name}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={theme.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Gợi ý du lịch</Text>
        {trip && (
          <Text style={styles.headerSubtitle}>{trip.destination}</Text>
        )}
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={theme.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Tìm kiếm gợi ý..."
          placeholderTextColor={theme.textSecondary}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color={theme.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      {/* Categories */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoriesContainer}
        contentContainerStyle={styles.categoriesContent}
      >
        {categories.map(renderCategoryButton)}
      </ScrollView>

      {/* Personalized Tips Info */}
      {selectedCategory === 'personalized' && personalizedTips && (
        <View style={styles.personalizedInfo}>
          <Text style={styles.personalizedInfoTitle}>
            Gợi ý cá nhân hóa ({personalizedTips.confidence}% độ tin cậy)
          </Text>
          <Text style={styles.personalizedInfoText}>
            Dựa trên: {personalizedTips.reasoning.join(', ')}
          </Text>
        </View>
      )}

      {/* Tips List */}
      <FlatList
        data={tips}
        renderItem={renderTipCard}
        keyExtractor={(item) => item.id}
        style={styles.tipsList}
        contentContainerStyle={styles.tipsContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="bulb-outline" size={48} color={theme.textSecondary} />
            <Text style={styles.emptyText}>Không tìm thấy gợi ý nào</Text>
            <Text style={styles.emptySubtext}>
              Thử thay đổi từ khóa tìm kiếm hoặc danh mục
            </Text>
          </View>
        }
      />
    </View>
  );
}

const themedStyles = (theme: any) => StyleSheet.create({
  backButton: {
    marginBottom: 8,
  },
  categoriesContainer: {
    marginBottom: 8,
  },
  categoriesContent: {
    paddingHorizontal: 16,
  },
  categoryButton: {
    alignItems: 'center',
    backgroundColor: theme.surface,
    borderColor: theme.border,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    marginRight: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  categoryButtonActive: {
    backgroundColor: theme.primary,
    borderColor: theme.primary,
  },
  categoryText: {
    color: theme.text,
    fontSize: 12,
    marginLeft: 4,
  },
  categoryTextActive: {
    color: theme.surface,
  },
  container: {
    backgroundColor: theme.background,
    flex: 1,
  },
  emptyContainer: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptySubtext: {
    color: theme.textSecondary,
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  emptyText: {
    color: theme.textSecondary,
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
  },
  header: {
    backgroundColor: theme.surface,
    borderBottomColor: theme.border,
    borderBottomWidth: 1,
    padding: 16,
    paddingTop: 50,
  },
  headerSubtitle: {
    color: theme.textSecondary,
    fontSize: 16,
    marginTop: 4,
  },
  headerTitle: {
    color: theme.text,
    fontSize: 24,
    fontWeight: 'bold',
  },
  personalizedBadge: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  personalizedInfo: {
    backgroundColor: theme.surface,
    borderLeftColor: theme.primary,
    borderLeftWidth: 4,
    borderRadius: 8,
    margin: 16,
    marginBottom: 8,
    padding: 12,
  },
  personalizedInfoText: {
    color: theme.textSecondary,
    fontSize: 12,
  },
  personalizedInfoTitle: {
    color: theme.text,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  personalizedText: {
    color: theme.primary,
    fontSize: 10,
    marginLeft: 2,
  },
  priorityBadge: {
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  priorityText: {
    color: theme.surface,
    fontSize: 10,
    fontWeight: '600',
  },
  searchContainer: {
    alignItems: 'center',
    backgroundColor: theme.surface,
    borderColor: theme.border,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    margin: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  searchInput: {
    color: theme.text,
    flex: 1,
    fontSize: 16,
    marginLeft: 8,
  },
  tag: {
    backgroundColor: theme.background,
    borderRadius: 4,
    marginRight: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  tagText: {
    color: theme.textSecondary,
    fontSize: 10,
  },
  tipCard: {
    backgroundColor: theme.surface,
    borderRadius: 12,
    elevation: 2,
    marginBottom: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  tipContent: {
    color: theme.text,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  tipFooter: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  tipHeader: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  tipTags: {
    flexDirection: 'row',
    flex: 1,
  },
  tipTitle: {
    color: theme.text,
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
  tipsContent: {
    padding: 16,
  },
  tipsList: {
    flex: 1,
  },
});