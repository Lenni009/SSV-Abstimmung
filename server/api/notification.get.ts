import { getNotificationEvent, getUserIdFromEmailHash } from '../db/queries';
import { errors } from '../variables/errors';

export default defineEventHandler(async (event) => {
  const { emailHash } = event.context;
  if (!emailHash || typeof emailHash !== 'string') throw errors.unauthorized;

  const userId = await getUserIdFromEmailHash(emailHash);
  if (!userId) throw errors.notFound;

  const notification = await getNotificationEvent(userId);
  return notification;
});
