import { Elysia, t } from 'elysia';
import { getUserBlockStatus, getUserVoteCreatorStatus, getVoteStartedStatus, setBlockStatus } from '../../db';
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
    async ({ params: { id: voteId }, body: { userId, blockStatus }, cookie: { token }, error }) => {
      if (!token.value) return error('Unauthorized');
      const [isVoteCreator, hasVoteStarted] = await Promise.all([
        getUserVoteCreatorStatus(voteId, token.value),
        getVoteStartedStatus(voteId),
      ]);
      if (!isVoteCreator || hasVoteStarted) return error('Forbidden');
      const isBlocked = await setBlockStatus(voteId, userId, blockStatus);
      return { isBlocked };
    },
    {
      body: t.Object({ userId: t.String(), blockStatus: t.Boolean() }),
      params: TypeBox(Id),
    }
  );
