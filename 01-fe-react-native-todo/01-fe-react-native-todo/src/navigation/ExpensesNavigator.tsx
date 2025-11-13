import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { ExpenseStackParamList } from '../types';

import DanhSachChiTieuScreen from '../screens/expenses/DanhSachChiTieuScreen';
import ChiTietChiTieuScreen from '../screens/expenses/ChiTietChiTieuScreen';
import TaoChiTieuScreen from '../screens/expenses/TaoChiTieuScreen';
import SuaChiTieuScreen from '../screens/expenses/SuaChiTieuScreen';
import BaoCaoChiTieuScreen from '../screens/expenses/BaoCaoChiTieuScreen';
import ViScreen from '../screens/wallet/ViScreen';
import NapTienScreen from '../screens/wallet/NapTienScreen';
import LichSuViScreen from '../screens/wallet/LichSuViScreen';

const Stack = createStackNavigator<ExpenseStackParamList>();

const ExpensesNavigator: React.FC = () => {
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
        name="DanhSachChiTieu"
        component={DanhSachChiTieuScreen}
        options={{
          title: 'Chi tiêu',
        }}
      />
      <Stack.Screen
        name="ChiTietChiTieu"
        component={ChiTietChiTieuScreen}
        options={{
          title: 'Chi tiết chi tiêu',
        }}
      />
      <Stack.Screen
        name="TaoChiTieu"
        component={TaoChiTieuScreen}
        options={{
          title: 'Thêm chi tiêu',
        }}
      />
      <Stack.Screen
        name="SuaChiTieu"
        component={SuaChiTieuScreen}
        options={{
          title: 'Chỉnh sửa chi tiêu',
        }}
      />
      <Stack.Screen
        name="BaoCaoChiTieu"
        component={BaoCaoChiTieuScreen}
        options={{
          title: 'Báo cáo chi tiêu',
        }}
      />
      <Stack.Screen
        name="Vi"
        component={ViScreen}
        options={{
          title: 'Ví của tôi',
        }}
      />
      <Stack.Screen
        name="NapTien"
        component={NapTienScreen}
        options={{
          title: 'Nạp tiền',
        }}
      />
      <Stack.Screen
        name="LichSuVi"
        component={LichSuViScreen}
        options={{
          title: 'Lịch sử giao dịch',
        }}
      />
    </Stack.Navigator>
  );
};

export default ExpensesNavigator;