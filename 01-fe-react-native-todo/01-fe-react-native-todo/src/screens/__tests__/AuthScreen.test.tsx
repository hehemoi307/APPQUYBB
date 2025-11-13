import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import AuthScreen from '../AuthScreen';
import { AuthProvider } from '../../contexts/AuthContext';

// Mock navigation
const createNavigationMock = () => ({ replace: jest.fn(), reset: jest.fn() });

describe('AuthScreen', () => {
  it('renders and allows login flow (mock)', async () => {
    const navigation = createNavigationMock() as any;

    const { getByPlaceholderText, getByText, getAllByText } = render(
      <AuthProvider>
        <AuthScreen navigation={navigation} />
      </AuthProvider>
    );

    const emailInput = getByPlaceholderText('name@example.com');
    const passwordInput = getByPlaceholderText('Mật khẩu');
  // component has a title and a button with the same text — pick the button instance
  const loginButtons = getAllByText('Đăng nhập');
  const loginButton = loginButtons[loginButtons.length - 1];

    fireEvent.changeText(emailInput, 'superadmin');
    fireEvent.changeText(passwordInput, 'super123');
    fireEvent.press(loginButton);

    await waitFor(() => {
      // After successful login AuthService will set storage and AuthProvider will update
      // We expect navigation.reset to be called
      expect(navigation.reset).toHaveBeenCalled();
    });
  });
});
