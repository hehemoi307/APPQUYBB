import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { SettingsStackParamList } from '../types';

import SettingsHomeScreen from '../screens/settings/SettingsHomeScreen';
import ProfileScreen from '../screens/settings/ProfileScreen';
import PreferencesScreen from '../screens/settings/PreferencesScreen';
import BackupRestoreScreen from '../screens/settings/BackupRestoreScreen';
import NotificationsScreen from '../screens/settings/NotificationsScreen';
import AboutScreen from '../screens/settings/AboutScreen';

const Stack = createStackNavigator<SettingsStackParamList>();

const SettingsNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#2196F3',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Stack.Screen
        name="SettingsHome"
        component={SettingsHomeScreen}
        options={{
          title: 'Cài đặt',
        }}
      />
      <Stack.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: 'Thông tin cá nhân',
        }}
      />
      <Stack.Screen
        name="Preferences"
        component={PreferencesScreen}
        options={{
          title: 'Tùy chỉnh',
        }}
      />
      <Stack.Screen
        name="BackupRestore"
        component={BackupRestoreScreen}
        options={{
          title: 'Sao lưu & Phục hồi',
        }}
      />
      <Stack.Screen
        name="Notifications"
        component={NotificationsScreen}
        options={{
          title: 'Thông báo',
        }}
      />
      <Stack.Screen
        name="About"
        component={AboutScreen}
        options={{
          title: 'Về ứng dụng',
        }}
      />
    </Stack.Navigator>
  );
};

export default SettingsNavigator;