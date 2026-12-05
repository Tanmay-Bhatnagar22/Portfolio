import { configDefaults, defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: [
      'tests/unit/**/*.test.ts',
      'tests/integration/**/*.test.ts',
    ],
    exclude: [
      ...configDefaults.exclude,
      'tests/e2e/**',
      'dist/**',
    ],
    globals: false,
    passWithNoTests: false,
  },
});
