import { authRoute } from '~/variables/auth';

export default defineNuxtRouteMiddleware(() => {
  const { loggedIn: isLoggedIn } = useUserSession();
  if (!isLoggedIn.value) {
    return navigateTo(authRoute);
  }
});
