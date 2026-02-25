import { getNotificationEvent, getUserIdFromEmailHash } from '../db/queries';
import { errors } from '../variables/errors';

export default defineEventHandler(async (event) => {
  const { userId: emailHash } = event.context;
  if (!emailHash || typeof emailHash !== 'string') throw errors.Unauthorized;

  const userId = await getUserIdFromEmailHash(emailHash);
  if (!userId) throw errors['Not Found'];

  const notification = await getNotificationEvent(userId);
  return notification;
});
