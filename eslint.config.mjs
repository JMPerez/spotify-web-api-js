// ESLint 10 flat config (replaces .eslintrc.json).
// Formatting rules (indent, quotes, brace-style, ...) are delegated to
// prettier, which runs via lint-staged on commit. Only functional rules
// from the legacy config that still exist in ESLint core are kept here.
import js from '@eslint/js';
import prettierConfig from 'eslint-config-prettier';

export default [
  {
    ignores: ['docs/**', 'coverage/**', 'node_modules/**']
  },
  js.configs.recommended,
  prettierConfig,
  {
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'script',
      globals: {
        window: 'readonly',
        console: 'readonly',
        fetch: 'readonly',
        AbortController: 'readonly'
      }
    },
    rules: {
      'brace-style': 'off',
      camelcase: 'off',
      curly: 'error',
      'default-case': 'error',
      eqeqeq: 'error',
      'guard-for-in': 'error',
      'no-console': 'off',
      'no-debugger': 'error',
      'no-empty': 'error',
      'no-undefined': 'error',
      'no-unreachable': 'error',
      radix: 'error'
    }
  },
  {
    files: ['__test__/**/*.js'],
    languageOptions: {
      sourceType: 'commonjs',
      globals: {
        describe: 'readonly',
        it: 'readonly',
        expect: 'readonly',
        beforeEach: 'readonly',
        afterEach: 'readonly',
        jest: 'readonly',
        setTimeout: 'readonly',
        clearTimeout: 'readonly',
        Promise: 'readonly',
        XMLHttpRequest: 'readonly',
        __dirname: 'readonly'
      }
    }
  }
];
