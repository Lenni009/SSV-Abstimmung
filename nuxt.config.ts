// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@vue.ts/complex-types/nuxt', '@vueuse/nuxt', 'nuxt-auth-utils', '@nuxt/icon', '@nuxt/test-utils/module'],

  complexTypes: {
    tsconfigPath: '.nuxt/tsconfig.app.json',
  },

  typescript: {
    typeCheck: process.env.NODE_ENV === 'production',
  },

  nitro: {
    preset: 'bun',
    experimental: {
      websocket: true,
    },
  },

  devServer: {
    port: 5173,
  },
});
