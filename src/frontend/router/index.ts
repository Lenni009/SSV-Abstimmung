import { createRouter, createWebHistory } from 'vue-router';
import { handleLogin, removeQueryParams } from './guards';

declare module 'vue-router' {
  interface RouteMeta {
    isInfoPage?: boolean;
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
      beforeEnter: [handleLogin, removeQueryParams],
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
      path: '/transparency',
      name: 'transparency',
      component: () => import('../pages/Transparency.vue'),
      meta: {
        isInfoPage: true,
      },
    },
    {
      path: '/callback',
      redirect: '/',
    },
    {
      path: '/imprint',
      name: 'imprint',
      component: () => import('../pages/Imprint.vue'),
      meta: {
        isInfoPage: true,
      },
    },
    {
      path: '/privacy',
      name: 'privacy',
      component: () => import('../pages/Privacy.vue'),
      meta: {
        isInfoPage: true,
      },
    },

    {
      name: 'notFound',
      path: '/:catchAll(.*)*',
      component: () => import('../pages/ErrorNotFound.vue'),
    },
  ],
});

export default router;
