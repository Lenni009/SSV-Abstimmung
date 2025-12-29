import { cookies } from '#shared/variables/cookies';

export default defineNuxtRouteMiddleware((to) => {
  const callbackParams = ['session_state', 'iss', 'code']; // parameters included in the callback url
  const allParamsIncluded = callbackParams.every((param) => param in to.query);

  if (allParamsIncluded && to.path !== '/auth/keycloak') {
    const isBlocked = useCookie<boolean | null>(cookies['block-route']);
    isBlocked.value = true;
    return navigateTo({ path: '/auth/keycloak', query: to.query });
  }
});
