import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { ExploreStackParamList } from '../types';

import DanhSachDiemDenScreen from '../screens/explore/DanhSachDiemDenScreen';
import ChiTietDiemDenScreen from '../screens/explore/ChiTietDiemDenScreen';
import AttractionMapScreen from '../screens/explore/AttractionMapScreen';
import ReviewsScreen from '../screens/explore/ReviewsScreen';

const Stack = createStackNavigator<ExploreStackParamList>();

const ExploreNavigator: React.FC = () => {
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
        name="DanhSachDiemDen"
        component={DanhSachDiemDenScreen}
        options={{
          title: 'Khám phá',
        }}
      />
      <Stack.Screen
        name="ChiTietDiemDen"
        component={ChiTietDiemDenScreen}
        options={{
          title: 'Chi tiết địa điểm',
        }}
      />
      <Stack.Screen
        name="BanDoDiemDen"
        component={AttractionMapScreen}
        options={{
          title: 'Bản đồ',
        }}
      />
      <Stack.Screen
        name="DanhGia"
        component={ReviewsScreen}
        options={{
          title: 'Đánh giá',
        }}
      />
    </Stack.Navigator>
  );
};

export default ExploreNavigator;