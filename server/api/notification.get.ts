import { errors } from '../variables/errors';
import { getNotificationEvent } from '../db/queries';

export default defineEventHandler(async (event) => {
  const { userId } = event.context;
  if (!userId || typeof userId !== 'string') throw errors.Unauthorized;

  const notification = await getNotificationEvent(userId);
  return notification;
});
