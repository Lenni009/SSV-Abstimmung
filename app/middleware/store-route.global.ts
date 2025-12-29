import { cookies } from '#shared/variables/cookies';

export default defineNuxtRouteMiddleware((to) => {
  if (to.path !== '/auth/keycloak') {
    const route = useCookie<string>(cookies.route);
    route.value = to.fullPath;
  }
});
