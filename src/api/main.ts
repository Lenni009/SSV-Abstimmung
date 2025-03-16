import { Elysia } from 'elysia';
import { TypeBox } from '@sinclair/typemap';
import { connectUser, setBlockStatus, getUserVoteStates, getVoteMeta, getUserExistsForVote } from './db';
import { Id } from '@/shared/types/id';
import { entitledPeoplePerBoard } from './variables/entitledToVote';
import { authenticatedEndpoints } from './endpoints/authenticated';
import { publicEndpoints } from './endpoints/public';
import { authEndpoints } from './endpoints/auth';
import { bearer } from '@elysiajs/bearer';
import { bearerToUserId } from './helpers/userId';

const port = 8001;
const app = new Elysia({ prefix: '/api' })
  .use(bearer())
  .use(authEndpoints)
  .use(publicEndpoints)
  .use(authenticatedEndpoints)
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
  // get amount of users who have voted (x users have voted, y users have not voted)
  .get(
    '/uservotes/:id',
    async ({ params: { id: voteId }, error }) => {
      const [userVoteStates, voteMeta] = await Promise.all([getUserVoteStates(voteId), getVoteMeta(voteId)]);
      if (!voteMeta?.hasStarted || voteMeta?.isClosed) return error('Forbidden');

      const totalAmount = userVoteStates.length;
      const usersWhoVoted = userVoteStates.filter(({ hasVoted }) => hasVoted).length;
      const usersWhoHaventVoted = totalAmount - usersWhoVoted;

      return { voted: usersWhoVoted, notVoted: usersWhoHaventVoted };
    },
    {
      params: TypeBox(Id),
    }
  )
  .listen(port);

export type App = typeof app;
