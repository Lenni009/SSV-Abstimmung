// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@pinia/nuxt', '@vue.ts/complex-types/nuxt', '@vueuse/nuxt', 'nuxt-auth-utils', '@nuxt/icon'],

  complexTypes: {
    tsconfigPath: '.nuxt/tsconfig.app.json',
  },

  // typescript: {
  //   typeCheck: true,
  // },

  nitro: {
    preset: 'deno-server',
    experimental: {
      websocket: true,
    },
  },

  routeRules: {
    '/callback': { redirect: '/auth/keycloak' }, // uses status code 307 (Temporary Redirect)
  },

  devServer: {
    port: 5173,
  },
});
