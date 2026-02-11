import { authRoute } from '~/variables/auth';
import { cookies } from '#shared/variables/cookies';

export default defineNuxtRouteMiddleware((to) => {
  if (to.path !== authRoute) {
    const route = useCookie<string>(cookies.route);
    route.value = to.fullPath;
  }
});
