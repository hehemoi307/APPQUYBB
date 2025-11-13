module.exports = {
  root: true,
  parser: '@typescript-eslint/parser',
  plugins: ['@typescript-eslint', 'react', 'react-native'],
  extends: [
    'eslint:recommended',
    'plugin:react/recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:react-native/all',
    'prettier'
  ],
  env: {
    'react-native/react-native': true,
    jest: true,
    node: true,
  },
  settings: {
    react: {
      version: 'detect'
    }
  },
  rules: {
    'react/prop-types': 'off',
    '@typescript-eslint/explicit-module-boundary-types': 'off',

    // Relax project-wide stylistic rules (large legacy codebase)
    'react-native/no-color-literals': 'off',
    'react-native/sort-styles': 'off',
    'react-native/no-inline-styles': 'off',
  'react-native/no-unused-styles': 'off',
  'react/no-unescaped-entities': 'off',
  'no-useless-catch': 'off',

    // TypeScript rules - make less strict to allow incremental typing
    '@typescript-eslint/no-explicit-any': 'warn',
    '@typescript-eslint/no-unused-vars': ['warn', { 'argsIgnorePattern': '^_' }],

  // allow require() in a few legacy places where dynamic import is used
  '@typescript-eslint/no-require-imports': 'off',

    // Some code patterns in the repo violate this; we'll fix gradually
    'no-case-declarations': 'off'
  }
};

