import { authRoute } from '~/variables/authProvider';

export default defineNuxtRouteMiddleware((to) => {
  const callbackParams = ['session_state', 'iss', 'code']; // parameters included in the callback url
  const allParamsIncluded = callbackParams.every((param) => param in to.query);

  if (allParamsIncluded && to.path !== authRoute) {
    return navigateTo({ path: authRoute, query: to.query });
  }
});
