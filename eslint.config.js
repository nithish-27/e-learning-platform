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
  // Demo recorder: Node scripts whose page.evaluate callbacks run in the browser.
  {
    files: ['demo/tools/**/*.cjs'],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
  {
    files: ['application/client/src/**/*.{js,jsx}'],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ['application/client/src/**/*.{js,jsx}'],
    ...reactHooks.configs.flat['recommended-latest'],
  },
  {
    ...reactRefresh.configs.vite(),
    files: ['application/client/src/**/*.jsx'],
    ignores: ['**/*.test.jsx'],
  },
  prettier,
];
