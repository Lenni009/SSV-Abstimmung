import { createRouter, createWebHistory } from 'vue-router';

declare module 'vue-router' {
  interface RouteMeta {
    isLegalPage?: boolean;
  }
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior: () => ({ left: 0, top: 0 }),
  routes: [
    {
      path: '/',
      name: 'dashboard',
      component: () => import('../pages/Dashboard.vue'),
    },
    {
      path: '/create/:id',
      name: 'create',
      component: () => import('../pages/Create.vue'),
    },
    {
      path: '/watch/:id',
      name: 'watch',
      component: () => import('../pages/Watch.vue'),
    },
    {
      path: '/vote/:id',
      name: 'vote',
      component: () => import('../pages/Vote.vue'),
    },
    {
      path: '/results/:id',
      name: 'results',
      component: () => import('../pages/Results.vue'),
    },
    {
      path: '/imprint',
      name: 'imprint',
      component: () => import('../pages/Imprint.vue'),
      meta: {
        isLegalPage: true,
      },
    },
    {
      path: '/privacy',
      name: 'privacy',
      component: () => import('../pages/Privacy.vue'),
      meta: {
        isLegalPage: true,
      },
    },

    {
      name: 'notFound',
      path: '/:catchAll(.*)*',
      component: () => import('../pages/ErrorNotFound.vue'),
    },
    {
      name: 'unauthorized',
      path: '/:catchAll(.*)*',
      component: () => import('../pages/ErrorUnauthorized.vue'),
    },
    {
      name: 'forbidden',
      path: '/:catchAll(.*)*',
      component: () => import('../pages/ErrorForbidden.vue'),
    },
  ],
});

export default router;
