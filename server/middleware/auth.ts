export default eventHandler(async (event) => {
  const route = getRequestURL(event).pathname;
  // route is in /api, but not /api/public or /api/auth or /api/_auth
  if (
    route.startsWith('/api/') &&
    !(route.startsWith('/api/public/') || route.startsWith('/api/auth/') || route.startsWith('/api/_auth/'))
  ) {
    await requireUserSession(event);
  }
});
