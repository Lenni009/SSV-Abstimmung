import { cookies } from '#shared/variables/cookies';
import { authRoute } from '~/variables/authProvider';

export default defineNuxtRouteMiddleware((to) => {
  if (to.path !== authRoute) {
    const route = useCookie<string>(cookies.route);
    route.value = to.fullPath;
  }
});
