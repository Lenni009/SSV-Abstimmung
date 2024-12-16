import { createRouter, createWebHistory } from 'vue-router';
import Dashboard from '../pages/Dashboard.vue';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'dashboard',
      component: Dashboard,
    },
    {
      path: '/create/:id',
      name: 'create',
      component: () => import('../pages/CreateVote.vue'),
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
      path: '/:catchAll(.*)*',
      component: () => import('../pages/ErrorNotFound.vue'),
    },
  ],
});

export default router;
