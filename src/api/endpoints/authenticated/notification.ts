import { getNotificationEvent } from '@/api/db';
import { Elysia } from 'elysia';

export const notificationEndpoints = new Elysia({ name: 'notification' }).get(
  '/notification',
  async ({ cookie: { token }, error }) => {
    if (!token.value) return error('Unauthorized');
    const notification = await getNotificationEvent(token.value);
    return notification;
  }
);
