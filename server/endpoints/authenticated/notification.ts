import { getNotificationEvent, ignoreVote } from '@@/server/db';
import { bearerToUserId } from '@@/server/utils/userId';
import { Id } from '#shared/types/id';
import { bearer } from '@elysiajs/bearer';
import { TypeBox } from '@sinclair/typemap';
import { Elysia } from 'elysia';

export const notificationEndpoints = new Elysia({ name: 'notification' })
  .use(bearer())
  .get('/notification', async ({ bearer, status }) => {
    const userId = await bearerToUserId(bearer);
    if (!userId) return status('Unauthorized');

    const notification = await getNotificationEvent(userId);
    return notification;
  })
  .post(
    '/ignore/:id',
    async ({ params: { id: voteId }, bearer, status }) => {
      const userId = await bearerToUserId(bearer);
      if (!userId) return status('Unauthorized');

      await ignoreVote(userId, voteId);
      return status('OK');
    },
    {
      params: TypeBox(Id),
    }
  );
