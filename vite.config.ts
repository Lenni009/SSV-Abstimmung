import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },

  server: {
    // host: true,
    // port: 5173,
    // watch: {
    //   usePolling: true,
    // },
    proxy: {
      '/api': {
        target: `http://localhost:8001/api`,
        changeOrigin: true,
        ws: true,
        rewriteWsOrigin: true,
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
