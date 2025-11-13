import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  ScrollView,
  TouchableOpacity,
  Image
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import TripTemplateService, { TripTemplate } from '../services/TripTemplateService';

interface TripTemplateModalProps {
  visible: boolean;
  onClose: () => void;
  onSelectTemplate: (template: TripTemplate) => void;
}

export default function TripTemplateModal({ visible, onClose, onSelectTemplate }: TripTemplateModalProps) {
  const { theme } = useTheme();
  const [templates] = useState<TripTemplate[]>(TripTemplateService.getAllTemplates());

  const styles = themedStyles(theme);

  const handleSelectTemplate = (template: TripTemplate) => {
    onSelectTemplate(template);
    onClose();
  };

  const getDurationText = (template: TripTemplate): string => {
    return `${template.duration} ngày`;
  };

  const getBudgetText = (template: TripTemplate): string => {
    return `${template.estimatedBudget.toLocaleString('vi-VN')} VND`;
  };

  const getMonthsText = (months: number[]): string => {
    const monthNames = [
      'Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4',
      'Tháng 5', 'Tháng 6', 'Tháng 7', 'Tháng 8',
      'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'
    ];
    return months.map(month => monthNames[month - 1]).join(', ');
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Chọn mẫu chuyến đi</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color={theme.text} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {templates.map((template) => (
            <TouchableOpacity
              key={template.id}
              style={styles.templateCard}
              onPress={() => handleSelectTemplate(template)}
              activeOpacity={0.7}
            >
              {/* Template Header */}
              <View style={styles.templateHeader}>
                <View style={styles.templateIcon}>
                  <Text style={styles.templateEmoji}>{template.image}</Text>
                </View>
                <View style={styles.templateInfo}>
                  <Text style={styles.templateName}>{template.name}</Text>
                  <Text style={styles.templateDescription}>{template.description}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={theme.textSecondary} />
              </View>

              {/* Template Details */}
              <View style={styles.templateDetails}>
                <View style={styles.detailItem}>
                  <Ionicons name="time-outline" size={16} color={theme.textSecondary} />
                  <Text style={styles.detailText}>{getDurationText(template)}</Text>
                </View>
                <View style={styles.detailItem}>
                  <Ionicons name="wallet-outline" size={16} color={theme.textSecondary} />
                  <Text style={styles.detailText}>{getBudgetText(template)}</Text>
                </View>
                <View style={styles.detailItem}>
                  <Ionicons name="calendar-outline" size={16} color={theme.textSecondary} />
                  <Text style={styles.detailText}>{getMonthsText(template.bestMonths)}</Text>
                </View>
              </View>

              {/* Sample Activities */}
              <View style={styles.activitiesPreview}>
                <Text style={styles.activitiesTitle}>Hoạt động nổi bật:</Text>
                <Text style={styles.activitiesText} numberOfLines={2}>
                  {template.activities.slice(0, 3).join(' • ')}
                  {template.activities.length > 3 && ` và ${template.activities.length - 3} hoạt động khác`}
                </Text>
              </View>

              {/* Category Badge */}
              <View style={styles.categoryContainer}>
                <View style={[styles.categoryBadge, { backgroundColor: theme.primary }]}>
                  <Text style={styles.categoryText}>{template.category}</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}

          <View style={styles.customOption}>
            <TouchableOpacity
              style={styles.customButton}
              onPress={() => {
                onSelectTemplate({} as TripTemplate); // Empty template for custom trip
                onClose();
              }}
            >
              <Ionicons name="add-circle-outline" size={24} color={theme.primary} />
              <Text style={styles.customButtonText}>Tạo chuyến đi tùy chỉnh</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

const themedStyles = (theme: any) => StyleSheet.create({
  activitiesPreview: {
    marginBottom: 8,
  },
  activitiesText: {
    color: theme.textSecondary,
    fontSize: 12,
    lineHeight: 16,
  },
  activitiesTitle: {
    color: theme.text,
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  categoryBadge: {
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  categoryContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  categoryText: {
    color: theme.surface,
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  closeButton: {
    padding: 4,
  },
  container: {
    backgroundColor: theme.background,
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  customButton: {
    alignItems: 'center',
    borderColor: theme.primary,
    borderRadius: 12,
    borderStyle: 'dashed',
    borderWidth: 2,
    flexDirection: 'row',
    justifyContent: 'center',
    padding: 16,
  },
  customButtonText: {
    color: theme.primary,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  customOption: {
    marginBottom: 24,
    marginTop: 8,
  },
  detailItem: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: 4,
  },
  detailText: {
    color: theme.textSecondary,
    fontSize: 12,
    marginLeft: 6,
  },
  header: {
    alignItems: 'center',
    backgroundColor: theme.surface,
    borderBottomColor: theme.border,
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    paddingTop: 50,
  },
  templateCard: {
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
  templateDescription: {
    color: theme.textSecondary,
    fontSize: 14,
    lineHeight: 18,
  },
  templateDetails: {
    marginBottom: 12,
  },
  templateEmoji: {
    fontSize: 24,
  },
  templateHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: 12,
  },
  templateIcon: {
    alignItems: 'center',
    backgroundColor: theme.background,
    borderRadius: 24,
    height: 48,
    justifyContent: 'center',
    marginRight: 12,
    width: 48,
  },
  templateInfo: {
    flex: 1,
  },
  templateName: {
    color: theme.text,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  title: {
    color: theme.text,
    fontSize: 20,
    fontWeight: '600',
  },
});