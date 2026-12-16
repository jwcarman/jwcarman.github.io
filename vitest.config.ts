import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/unit/**/*.test.ts', 'tests/build/**/*.test.ts'],
    // Build tests share node_modules (and Vite's dependency cache), so concurrent builds collide.
    fileParallelism: false,
  },
});
