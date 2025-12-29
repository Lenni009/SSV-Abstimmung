import { cookies } from '#shared/variables/cookies';

export default defineNuxtRouteMiddleware((to) => {
  const isBlocked = useCookie<boolean | null>(cookies['block-route']) ?? false;
  console.log('blocked', isBlocked.value);
  if (!isBlocked.value && to.path !== '/auth/keycloak') {
    const route = useCookie<string>(cookies.route);
    route.value = to.fullPath;
  }
});
