import { Elysia, t } from 'elysia';
import {
  getUserBlockStatus,
  getUserIdFromIndex,
  getUserVoteCreatorStatus,
  getVoteStartedStatus,
  setBlockStatus,
} from '../../db';
import { Id } from '@/shared/types/id';
import { TypeBox } from '@sinclair/typemap';
import { bearer } from '@elysiajs/bearer';
import { bearerToUserId } from '@/api/helpers/userId';

export const blockEndpoints = new Elysia({ name: 'block' })
  .use(bearer())
  .get(
    '/block/:id',
    async ({ params: { id: voteId }, bearer, error }) => {
      const userId = await bearerToUserId(bearer);
      if (!userId) return error('Unauthorized');
      const isBlocked = await getUserBlockStatus(voteId, userId);
      return { isBlocked };
    },
    {
      params: TypeBox(Id),
    }
  )
  .patch(
    '/block/:id',
    async ({ params: { id: voteId }, body: { userIndex, blockStatus }, bearer, error }) => {
      const userId = await bearerToUserId(bearer);
      if (!userId) return error('Unauthorized');
      const [isVoteCreator, hasVoteStarted, blockUserId] = await Promise.all([
        getUserVoteCreatorStatus(voteId, userId),
        getVoteStartedStatus(voteId),
        getUserIdFromIndex(userIndex),
      ]);
      if (!isVoteCreator || hasVoteStarted) return error('Forbidden');
      if (!blockUserId) return error('Not Found');
      const isBlocked = await setBlockStatus(voteId, blockUserId, blockStatus);
      return { isBlocked };
    },
    {
      body: t.Object({ userIndex: t.Number({ minimum: 1 }), blockStatus: t.Boolean() }),
      params: TypeBox(Id),
    }
  );
