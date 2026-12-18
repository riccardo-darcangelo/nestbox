import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: [
      'dist/', '.angular/', 'node_modules/', 'coverage/',
      'playwright-report/', 'test-results/',
      'target/', 'src-tauri/target/', 'src-tauri/gen/',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{js,mjs,cjs}'],
    languageOptions: { globals: globals.node },
  },
);
