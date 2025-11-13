// Jest setup: mocks for native modules used in tests
const mockAsyncStorage = require('@react-native-async-storage/async-storage/jest/async-storage-mock');

jest.mock('@react-native-async-storage/async-storage', () => mockAsyncStorage);

// Optional: silence warning for Animated: `useNativeDriver` not supported
defineProperty = Object.defineProperty;
try {
  // no-op
} catch (e) {}

// Mock react-native-toast-message (simple mock for tests)
jest.mock('react-native-toast-message', () => ({
  show: jest.fn(),
  hide: jest.fn(),
  default: { show: jest.fn(), hide: jest.fn() }
}));

// Mock @expo/vector-icons to a simple component to avoid ESM transform issues
jest.mock('@expo/vector-icons', () => ({
  Ionicons: (props) => {
    const React = require('react');
    return React.createElement('Ionicons', props);
  }
}));
