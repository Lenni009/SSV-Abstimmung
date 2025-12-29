import { cookies } from '#shared/variables/cookies';

export default defineNuxtRouteMiddleware((to) => {
  const { loggedIn: isLoggedIn } = useUserSession();
  if (!isLoggedIn.value) {
    const route = useCookie<string>(cookies.route);
    route.value = to.fullPath;

    return navigateTo('/auth/keycloak');
  }
});
