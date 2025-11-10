// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: [
    '@sidebase/nuxt-auth',
    '@pinia/nuxt',
    '@vue.ts/complex-types/nuxt',
    '@vueuse/nuxt',
  ],

  typescript: {
    typeCheck: true,
  },

  nitro: {
    experimental: {
      websocket: true,
    },
  },

  auth: {
    isEnabled: true,
    provider: {
      type: 'authjs',
      defaultProvider: 'keycloak',
      addDefaultCallbackUrl: process.env.AUTH_CALLBACK_URL ?? '',
    },
    sessionRefresh: {
      enablePeriodically: false,
      enableOnWindowFocus: true,
    },
  },

  devServer: {
    port: 5173,
  },
});