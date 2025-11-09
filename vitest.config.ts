import { defineConfig } from 'vitest/config';

export default defineConfig({
  // options for vitest
  test: {
    globals: true,
    environment: 'happy-dom',
    coverage: {
      include: ['src/**.{ts,vue}', 'src/**/**.{ts,vue}'],
      exclude: ['src/api/**/**.ts', 'src/**/**.d.ts'],
      clean: true,
      all: true,
    },
  },
});
