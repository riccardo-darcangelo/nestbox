import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/**/*.spec.ts'],
    environment: 'node',
    coverage: {
      provider: 'istanbul',
      all: true,
      reporter: ['text', 'html'],
      reportsDirectory: 'coverage',
      // Measure everything under src/app; UI/framework files opt out via an
      // `istanbul ignore file` marker (covered by e2e). Pure data/type files
      // have no logic to test and are excluded here.
      include: ['src/app/**/*.ts'],
      exclude: [
        '**/*.spec.ts',
        'src/app/core/models.ts',
        'src/app/core/demo-data.ts',
        'src/app/core/theme/theme.types.ts',
        'src/app/core/theme/tokens.ts',
        'src/app/core/i18n/locales.ts',
        'src/app/core/i18n/dict/**',
      ],
      thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 },
    },
  },
});
