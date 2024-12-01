import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

// https://vitejs.dev/config/
export default defineConfig({
  // base: '/incorrect-system-names/',
  plugins: [vue()],
  build: {
    rollupOptions: {
      input: ['index.html', 'impressum.html', 'datenschutz.html'],
    },
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src/frontend', import.meta.url)),
    },
  },
});
