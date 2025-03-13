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

export const blockEndpoints = new Elysia({ name: 'block' })
  .get(
    '/block/:id',
    async ({ params: { id: voteId }, cookie: { token }, error }) => {
      if (!token.value) return error('Unauthorized');
      const isBlocked = await getUserBlockStatus(voteId, token.value);
      return { isBlocked };
    },
    {
      params: TypeBox(Id),
    }
  )
  .patch(
    '/block/:id',
    async ({ params: { id: voteId }, body: { userIndex, blockStatus }, cookie: { token }, error }) => {
      if (!token.value) return error('Unauthorized');
      const [isVoteCreator, hasVoteStarted, userId] = await Promise.all([
        getUserVoteCreatorStatus(voteId, token.value),
        getVoteStartedStatus(voteId),
        getUserIdFromIndex(userIndex),
      ]);
      if (!isVoteCreator || hasVoteStarted) return error('Forbidden');
      if (!userId) return error('Not Found');
      const isBlocked = await setBlockStatus(voteId, userId, blockStatus);
      return { isBlocked };
    },
    {
      body: t.Object({ userIndex: t.Number({ minimum: 1 }), blockStatus: t.Boolean() }),
      params: TypeBox(Id),
    }
  );
