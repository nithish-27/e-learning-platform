import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import reactHooks from 'eslint-plugin-react-hooks';
import { reactRefresh } from 'eslint-plugin-react-refresh';
import globals from 'globals';

export default [
  {
    ignores: [
      '**/dist/',
      '**/coverage/',
      'uploads/',
      'docs/',
      'playwright-report/',
      'reports/',
      '**/mockServiceWorker.js',
    ],
  },
  js.configs.recommended,
  {
    files: ['**/*.{js,jsx,cjs}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.node,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
  { files: ['**/*.cjs'], languageOptions: { sourceType: 'commonjs' } },
  {
    files: ['apps/web/src/**/*.{js,jsx}'],
    languageOptions: { globals: globals.browser },
  },
  { files: ['apps/web/src/**/*.{js,jsx}'], ...reactHooks.configs.flat['recommended-latest'] },
  {
    ...reactRefresh.configs.vite(),
    files: ['apps/web/src/**/*.jsx'],
    ignores: ['**/*.test.jsx'],
  },
  prettier,
];
