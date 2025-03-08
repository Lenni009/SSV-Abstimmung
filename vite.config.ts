import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import VueComplexTypes from '@vue.ts/complex-types/vite';

// https://vitejs.dev/config/
export default defineConfig({
  // plugin order is important!
  // we need the VueComplexTypes plugin to use the inferred VoteData type as Vue props
  plugins: [VueComplexTypes(), vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },

  server: {
    proxy: {
      '/api': {
        target: `http://localhost:8001/api`,
        ws: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },

  test: {
    // options for vitest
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
