import { getNotificationEvent } from '@/api/db';
import { bearerToUserId } from '@/api/helpers/userId';
import { bearer } from '@elysiajs/bearer';
import { Elysia } from 'elysia';

export const notificationEndpoints = new Elysia({ name: 'notification' })
  .use(bearer())
  .get('/notification', async ({ bearer, error }) => {
    const userId = await bearerToUserId(bearer);
    if (!userId) return error('Unauthorized');

    const notification = await getNotificationEvent(userId);
    return notification;
  });
