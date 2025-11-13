import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { ScheduleStackParamList } from '../types';

import ScheduleListScreen from '../screens/schedule/ScheduleListScreen';
import ScheduleDetailScreen from '../screens/schedule/ScheduleDetailScreen';
import CreateScheduleScreen from '../screens/schedule/CreateScheduleScreen';
import EditScheduleScreen from '../screens/schedule/EditScheduleScreen';

const Stack = createStackNavigator<ScheduleStackParamList>();

const ScheduleNavigator: React.FC = () => {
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
        name="DanhSachLichTrinh"
        component={ScheduleListScreen}
        options={{
          title: 'Lịch trình',
        }}
      />
      <Stack.Screen
        name="ChiTietLichTrinh"
        component={ScheduleDetailScreen}
        options={{
          title: 'Chi tiết lịch trình',
        }}
      />
      <Stack.Screen
        name="TaoLichTrinh"
        component={CreateScheduleScreen}
        options={{
          title: 'Thêm hoạt động',
        }}
      />
      <Stack.Screen
        name="SuaLichTrinh"
        component={EditScheduleScreen}
        options={{
          title: 'Chỉnh sửa hoạt động',
        }}
      />
    </Stack.Navigator>
  );
};

export default ScheduleNavigator;