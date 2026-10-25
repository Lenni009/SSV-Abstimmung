import { authRoute } from '~/variables/auth';

// oxlint-disable-next-line typescript/promise-function-async -- navigateTo must not be awaited according to nuxt docs: https://nuxt.com/docs/4.x/api/utils/navigate-to#within-route-middleware
export default defineNuxtRouteMiddleware((to) => {
  const callbackParams = ['session_state', 'iss', 'code']; // parameters included in the callback url
  const allParamsIncluded = callbackParams.every((param) => param in to.query);

  if (allParamsIncluded && to.path !== authRoute) {
    return navigateTo({ path: authRoute, query: to.query });
  }
});
