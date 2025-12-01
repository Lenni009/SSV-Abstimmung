import { getNotificationEvent } from '../db/queries';
import { errors } from '../variables/errors';

export default defineEventHandler(async (event) => {
  const { userId } = event.context;
  if (!userId) throw errors.Unauthorized;

  const notification = await getNotificationEvent(userId);
  return notification;
});
