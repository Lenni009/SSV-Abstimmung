import { Elysia, t } from 'elysia';
import {
  getUserBlockStatus,
  getUserIdFromPublicId,
  getUserVoteCreatorStatus,
  getVoteStartedStatus,
  setBlockStatus,
} from '../../db';
import { Id } from '@/shared/types/id';
import { TypeBox } from '@sinclair/typemap';
import { bearer } from '@elysiajs/bearer';
import { bearerToUserId } from '@/api/helpers/userId';
import { UserPublicId } from '@/shared/types/user';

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
    async ({ params: { id: voteId }, body: { userPublicId, newBlockStatus }, bearer, error }) => {
      const userId = await bearerToUserId(bearer);
      if (!userId) return error('Unauthorized');
      const [isVoteCreator, hasVoteStarted, blockUserId] = await Promise.all([
        getUserVoteCreatorStatus(voteId, userId),
        getVoteStartedStatus(voteId),
        getUserIdFromPublicId(userPublicId),
      ]);
      if (!isVoteCreator || hasVoteStarted) return error('Forbidden');
      if (!blockUserId) return error('Not Found');
      const isBlocked = await setBlockStatus(voteId, blockUserId, newBlockStatus);
      return { isBlocked };
    },
    {
      body: t.Object({ userPublicId: TypeBox(UserPublicId), newBlockStatus: t.Boolean() }),
      params: TypeBox(Id),
    }
  );
