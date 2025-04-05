import { connectUser, getUserNameData, getUserExistsForVote, getVoteMeta, setBlockStatus } from '@/api/db';
import { bearerToUserId } from '@/api/helpers/userId';
import { entitledPeoplePerBoard } from '@/api/variables/entitledToVote';
import { Id } from '@/shared/types/id';
import { bearer } from '@elysiajs/bearer';
import { TypeBox } from '@sinclair/typemap';
import { Elysia } from 'elysia';

export const userEndpoints = new Elysia({ name: 'user' })
  .use(bearer())
  .post(
    '/checkin/:id',
    async ({ params: { id: voteId }, bearer, error }) => {
      const userId = await bearerToUserId(bearer);
      if (!userId) return error('Unauthorized');

      const [userExistsInDb, voteMeta] = await Promise.all([getUserExistsForVote(voteId, userId), getVoteMeta(voteId)]);
      if (!voteMeta) return error('Not Found');
      const { board, hasStarted, isJoinEnabled } = voteMeta;

      if (hasStarted && !userExistsInDb) return error('Forbidden');

      try {
        await connectUser(voteId, userId);
      } catch {
        return error('Not Found');
      }

      // block user if (joining is disabled AND the vote hasn't started yet) OR (they just joined AND are not in the allow list AND allow list is not empty)
      if (
        (!isJoinEnabled && !hasStarted) ||
        (!userExistsInDb && entitledPeoplePerBoard[board]?.length && !entitledPeoplePerBoard[board]?.includes(userId))
      ) {
        await setBlockStatus(voteId, userId, true);
      }

      return error('OK');
    },
    {
      params: TypeBox(Id),
    }
  )
  .get('/username', async ({ bearer, error }) => {
    const userId = await bearerToUserId(bearer);
    if (!userId) return error('Unauthorized');

    const nameData = await getUserNameData(userId);
    if (!nameData) return error('Not Found');

    const { userName, customName } = nameData;
    return { userName: customName ?? userName };
  });
