// import { cookies } from '#shared/variables/cookies';

export default eventHandler(async (event) => {
  const route = getRequestURL(event).pathname;

  const unprotectedRoutes = ['public', 'auth', '_auth', '_nuxt_icon'];
  const unprotectedRoutesExpanded = unprotectedRoutes.map((item) => `/api/${item}/`);

  if (route.startsWith('/api/') && unprotectedRoutesExpanded.every((item) => !route.startsWith(item))) {
    // setCookie(event, cookies['block-route'], 'true');
    await requireUserSession(event);
  }
});
