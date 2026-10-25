import { authRoute } from '~/variables/auth';

// oxlint-disable-next-line typescript/promise-function-async -- no await navigateTo in middleware
export default defineNuxtRouteMiddleware(() => {
  const { loggedIn: isLoggedIn } = useUserSession();
  if (!isLoggedIn.value) {
    return navigateTo(authRoute);
  }
});
