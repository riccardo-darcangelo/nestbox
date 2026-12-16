import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/**/*.spec.ts'],
    environment: 'node',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      reportsDirectory: 'coverage',
      // Framework-independent logic. Angular components/services are covered by e2e.
      include: [
        'src/app/core/search.ts',
        'src/app/core/i18n/translate.ts',
        'src/app/core/theme/theme-vars.ts',
      ],
      thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 },
    },
  },
});
