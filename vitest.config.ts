import { defineConfig } from 'vitest/config';

export default defineConfig({
  // options for vitest
  test: {
    globals: true,
    environment: 'happy-dom',
    coverage: {
      include: ['/**.{ts,vue}', '/**/**.{ts,vue}'],
      exclude: ['server/**/**.ts', '/**/**.d.ts'],
      clean: true,
      all: true,
    },
  },
});
