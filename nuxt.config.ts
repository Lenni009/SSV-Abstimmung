// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: [
    '@vue.ts/complex-types/nuxt',
    '@vueuse/nuxt',
    'nuxt-auth-utils',
    '@nuxt/icon',
    '@nuxt/test-utils/module',
    '@formkit/auto-animate/nuxt',
  ],
  css: ['@picocss/pico', '@/styles/styles.css'],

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

  routeRules: {
    '/_db': { redirect: `https://${process.env.PROJECT_DRIZZLE_URL_PROD}` },
  },

  app: {
    head: {
      title: 'SSV-Abstimmung',
      htmlAttrs: {
        lang: 'de',
      },
      link: [
        { rel: 'icon', type: 'image/png', href: '/favicon-16x16.png', sizes: '16x16' },
        { rel: 'icon', type: 'image/png', href: '/favicon-32x32.png', sizes: '32x32' },
        { rel: 'icon', type: 'image/png', href: '/favicon-96x96.png', sizes: '96x96' },
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'shortcut icon', href: '/favicon.ico' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png', sizes: '180x180' },
        { rel: 'manifest', href: '/site.webmanifest' },
      ],
      meta: [
        { name: 'apple-mobile-web-app-title', content: 'SSV-Abstimmung' },
        { name: 'description', content: 'Abstimmungstool der studentischen Selbstverwaltung der HTWK' },
      ],
    },
  },
});
