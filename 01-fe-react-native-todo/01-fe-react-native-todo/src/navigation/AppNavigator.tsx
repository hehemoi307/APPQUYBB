import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { RootTabParamList } from '../types';
import TripsScreen from '../screens/TripsScreen';
import ExpensesScreen from '../screens/ExpensesScreen';
import ScheduleScreen from '../screens/ScheduleScreen';
import ExploreScreenBasic from '../screens/ExploreScreenBasic';
import SettingsScreen from '../screens/SettingsScreen';
import AuthScreen from '../screens/AuthScreen';
import ErrorBoundary from '../components/ErrorBoundary';

const Tab = createBottomTabNavigator<RootTabParamList>();
const Stack = createNativeStackNavigator();

const MainTabs: React.FC = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
            tabBarIcon: ({ focused, color, size }) => {
              let iconName: keyof typeof Ionicons.glyphMap;

              if (route.name === 'ChuyenDi') {
                iconName = focused ? 'airplane' : 'airplane-outline';
              } else if (route.name === 'ChiTieu') {
                iconName = focused ? 'wallet' : 'wallet-outline';
              } else if (route.name === 'LichTrinh') {
                iconName = focused ? 'calendar' : 'calendar-outline';
              } else if (route.name === 'KhamPha') {
                iconName = focused ? 'compass' : 'compass-outline';
              } else if (route.name === 'CaiDat') {
                iconName = focused ? 'settings' : 'settings-outline';
              } else {
                iconName = 'help-circle-outline';
              }

              return <Ionicons name={iconName} size={size} color={color} />;
            },
            tabBarActiveTintColor: '#2196F3',
            tabBarInactiveTintColor: 'gray',
            headerStyle: {
              backgroundColor: '#2196F3',
            },
            headerTintColor: '#fff',
            headerTitleStyle: {
              fontWeight: 'bold',
            },
      })}
  >
    <Tab.Screen
      name="ChuyenDi"
      component={TripsScreen}
      options={{
        title: 'Chuyến đi',
        headerShown: true,
      }}
    />
    <Tab.Screen
      name="ChiTieu"
      component={ExpensesScreen}
      options={{
        title: 'Chi tiêu',
        headerShown: true,
      }}
    />
    <Tab.Screen
      name="LichTrinh"
      component={ScheduleScreen}
      options={{
        title: 'Lịch trình',
        headerShown: true,
      }}
    />
    <Tab.Screen
      name="KhamPha"
      component={ExploreScreenBasic}
      options={{
        title: 'Khám phá',
        headerShown: true,
      }}
    />
    <Tab.Screen
      name="CaiDat"
      component={SettingsScreen}
      options={{
        title: 'Cài đặt',
        headerShown: true,
      }}
    />
  </Tab.Navigator>
);

const AppNavigator: React.FC = () => {
  return (
    <ErrorBoundary>
      <SafeAreaProvider>
        <NavigationContainer>
          <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="Auth">
            <Stack.Screen name="Auth" component={AuthScreen} />
            <Stack.Screen name="Main" component={MainTabs} />
          </Stack.Navigator>
        </NavigationContainer>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
};

export default AppNavigator;