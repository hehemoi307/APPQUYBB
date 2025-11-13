import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, ThemeMode } from '../contexts/ThemeContext';

interface ThemeSwitcherProps {
  style?: any;
}

export const ThemeSwitcher: React.FC<ThemeSwitcherProps> = ({ style }) => {
  const { theme, themeMode, setThemeMode, isDark } = useTheme();

  const themes: { mode: ThemeMode; label: string; icon: string }[] = [
    { mode: 'light', label: 'Sáng', icon: 'sunny' },
    { mode: 'dark', label: 'Tối', icon: 'moon' },
    { mode: 'auto', label: 'Tự động', icon: 'phone-portrait' },
  ];

  const styles = StyleSheet.create({
    activeThemeLabel: {
      color: '#FFFFFF',
    },
    activeThemeOption: {
      backgroundColor: theme.primary,
      borderColor: theme.primary,
    },
    container: {
      backgroundColor: theme.card,
      borderColor: theme.border,
      borderRadius: 12,
      borderWidth: 1,
      padding: 16,
      ...style,
    },
    themeIcon: {
      marginBottom: 4,
    },
    themeLabel: {
      color: theme.textSecondary,
      fontSize: 12,
      fontWeight: '500',
    },
    themeOption: {
      alignItems: 'center',
      backgroundColor: theme.surface,
      borderColor: theme.border,
      borderRadius: 8,
      borderWidth: 1,
      flex: 1,
      marginHorizontal: 4,
      paddingHorizontal: 8,
      paddingVertical: 12,
    },
    themeOptions: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    title: {
      color: theme.text,
      fontSize: 16,
      fontWeight: '600',
      marginBottom: 12,
    },
  });

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Giao diện</Text>
      <View style={styles.themeOptions}>
        {themes.map((themeOption) => (
          <TouchableOpacity
            key={themeOption.mode}
            style={[
              styles.themeOption,
              themeMode === themeOption.mode && styles.activeThemeOption,
            ]}
            onPress={() => setThemeMode(themeOption.mode)}
          >
            <Ionicons
              name={themeOption.icon as any}
              size={24}
              color={
                themeMode === themeOption.mode
                  ? '#FFFFFF'
                  : theme.textSecondary
              }
              style={styles.themeIcon}
            />
            <Text
              style={[
                styles.themeLabel,
                themeMode === themeOption.mode && styles.activeThemeLabel,
              ]}
            >
              {themeOption.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

export default ThemeSwitcher;