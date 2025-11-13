module.exports = {
  preset: 'react-native',
  // Use babel-jest so Babel (expo preset) handles TS/TSX -> JS transformation for tests
  transform: {
    '^.+\\.(js|jsx|ts|tsx)$': 'babel-jest',
  },
  // Use node environment for react-native preset compatibility
  testEnvironment: 'node',
  setupFilesAfterEnv: ['@testing-library/jest-native/extend-expect'],
  // Mock native modules before tests run
  setupFiles: ['./jest.setup.js'],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],
  transformIgnorePatterns: [
    'node_modules/(?!(react-native|@react-native|@react-navigation|react-native-toast-message|@expo|@expo/vector-icons|@unimodules)/)'
  ],
};
