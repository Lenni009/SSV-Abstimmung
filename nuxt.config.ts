import VueComplexTypes from '@vue.ts/complex-types/vite';

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@sidebase/nuxt-auth', '@pinia/nuxt'],

  // typescript: {
  //   typeCheck: true,
  // },

  nitro: {
    experimental: {
      websocket: true,
    },
  },

  vite: {
    plugins: [VueComplexTypes()],
  },

  auth: {
    isEnabled: true,
    // disableServerSideAuth: true,
    // globalAppMiddleware: true,
    provider: {
      type: 'authjs',
      defaultProvider: 'keycloak',
      addDefaultCallbackUrl: process.env.AUTH_CALLBACK_URL,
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
