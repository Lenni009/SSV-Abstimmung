import { getServerSession } from '#auth';
import { errors } from '../variables/errors';

export default eventHandler(async (event) => {
  const route = getRequestURL(event).pathname;
  // route is in /api, but not /api/public or /api/auth
  if (route.startsWith('/api/') && !(route.startsWith('/api/public/') || route.startsWith('/api/auth/'))) {
    const session = await getServerSession(event);
    if (!session) throw errors.Unauthorized;
  }
});
