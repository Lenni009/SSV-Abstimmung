import { Elysia, t } from 'elysia';
import {
  getUserBlockStatus,
  getUserIdFromPublicId,
  getUserVoteCreatorStatus,
  getVoteStartedStatus,
  setBlockStatus,
} from '@@/server/db';
import { Id } from '#shared/types/id';
import { TypeBox } from '@sinclair/typemap';
import { bearer } from '@elysiajs/bearer';
import { bearerToUserId } from '@@/server/utils/userId';
import { UserPublicId } from '#shared/types/user';

export const blockEndpoints = new Elysia({ name: 'block' })
  .use(bearer())
  .get(
    '/block/:id',
    async ({ params: { id: voteId }, bearer, status }) => {
      const userId = await bearerToUserId(bearer);
      if (!userId) return status('Unauthorized');
      const isBlocked = await getUserBlockStatus(voteId, userId);
      return { isBlocked };
    },
    {
      params: TypeBox(Id),
    }
  )
  .patch(
    '/block/:id',
    async ({ params: { id: voteId }, body: { userPublicId, newBlockStatus }, bearer, status }) => {
      const userId = await bearerToUserId(bearer);
      if (!userId) return status('Unauthorized');
      const [isVoteCreator, hasVoteStarted, blockUserId] = await Promise.all([
        getUserVoteCreatorStatus(voteId, userId),
        getVoteStartedStatus(voteId),
        getUserIdFromPublicId(userPublicId),
      ]);
      if (!isVoteCreator || hasVoteStarted) return status('Forbidden');
      if (!blockUserId) return status('Not Found');
      const isBlocked = await setBlockStatus(voteId, blockUserId, newBlockStatus);
      return { isBlocked };
    },
    {
      body: t.Object({ userPublicId: TypeBox(UserPublicId), newBlockStatus: t.Boolean() }),
      params: TypeBox(Id),
    }
  );
