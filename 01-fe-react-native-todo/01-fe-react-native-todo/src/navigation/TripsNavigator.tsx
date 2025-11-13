import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { TripStackParamList } from '../types';

import DanhSachChuyenDiScreen from '../screens/trips/DanhSachChuyenDiScreen';
import ChiTietChuyenDiScreen from '../screens/trips/ChiTietChuyenDiScreen';
import TaoChuyenDiScreen from '../screens/trips/TaoChuyenDiScreen';
import SuaChuyenDiScreen from '../screens/trips/SuaChuyenDiScreen';

const Stack = createStackNavigator<TripStackParamList>();

const TripsNavigator: React.FC = () => {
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
        name="DanhSachChuyenDi"
        component={DanhSachChuyenDiScreen}
        options={{
          title: 'Chuyến đi của tôi',
        }}
      />
      <Stack.Screen
        name="ChiTietChuyenDi"
        component={ChiTietChuyenDiScreen}
        options={{
          title: 'Chi tiết chuyến đi',
        }}
      />
      <Stack.Screen
        name="TaoChuyenDi"
        component={TaoChuyenDiScreen}
        options={{
          title: 'Tạo chuyến đi mới',
        }}
      />
      <Stack.Screen
        name="SuaChuyenDi"
        component={SuaChuyenDiScreen}
        options={{
          title: 'Chỉnh sửa chuyến đi',
        }}
      />
    </Stack.Navigator>
  );
};

export default TripsNavigator;