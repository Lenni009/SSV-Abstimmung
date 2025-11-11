export default defineNuxtRouteMiddleware((to, from) => {
  const callbackParams = ['session_state', 'iss', 'code']; // parameters included in the callback url
  const allParamsIncluded = callbackParams.every((param) => param in to.query);

  if (allParamsIncluded && to.path !== '/auth/keycloak') {
    return navigateTo({ path: '/auth/keycloak', query: to.query }, { redirectCode: 307 });
  }
});
