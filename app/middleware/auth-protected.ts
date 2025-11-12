export default defineNuxtRouteMiddleware((to) => {
  const { loggedIn: isLoggedIn } = useUserSession();
  if (!isLoggedIn) {
    return navigateTo('/auth/keycloak');
  }
});
