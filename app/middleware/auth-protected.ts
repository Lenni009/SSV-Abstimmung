export default defineNuxtRouteMiddleware((to) => {
  const { loggedIn: isLoggedIn } = useUserSession();
  if (!isLoggedIn.value) {
    return navigateTo('/auth/keycloak');
  }
});
