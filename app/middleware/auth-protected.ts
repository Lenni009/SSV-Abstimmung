import { cookies } from '#shared/variables/cookies';

export default defineNuxtRouteMiddleware((to) => {
  const { loggedIn: isLoggedIn } = useUserSession();
  if (!isLoggedIn.value) {
    console.log(`setting route to ${to.fullPath}`)
    const route = useCookie<string>(cookies.route);
    route.value = to.fullPath;

    const isBlocked = useCookie<boolean | null>(cookies['block-route']);
    isBlocked.value = true;
    return navigateTo('/auth/keycloak');
  }
});
