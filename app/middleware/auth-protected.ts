import { authRoute } from '~/variables/authProvider';

export default defineNuxtRouteMiddleware((to) => {
  const { loggedIn: isLoggedIn } = useUserSession();
  if (!isLoggedIn.value) {
    return navigateTo(authRoute);
  }
});
