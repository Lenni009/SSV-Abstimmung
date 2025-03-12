import { Elysia } from 'elysia';
import { TypeBox } from '@sinclair/typemap';
import {
  getUserIdFromToken,
  connectUser,
  setBlockStatus,
  getUserVoteStates,
  getVoteMeta,
  getUserExistsForVote,
} from './db';
import { Id } from '@/shared/types/id';
import { entitledPeoplePerBoard } from './variables/entitledToVote';
import { authenticatedEndpoints } from './endpoints/authenticated';
import { publicEndpoints } from './endpoints/public';
import { authEndpoints } from './endpoints/auth';

const port = 8001;
const app = new Elysia({ prefix: '/api' })
  .use(authEndpoints)
  .use(publicEndpoints)
  .use(authenticatedEndpoints)
  .post(
    '/checkin/:id',
    async ({ params: { id: voteId }, cookie: { token }, error }) => {
      if (!token.value) return error('Unauthorized');
      const [userId, userExistsInDb, voteMeta] = await Promise.all([
        getUserIdFromToken(token.value),
        getUserExistsForVote(voteId, token.value),
        getVoteMeta(voteId),
      ]);
      if (!voteMeta) return error('Not Found');
      if (!userId) return error('Unauthorized');
      const { board } = voteMeta;

      try {
        await connectUser(voteId, token.value);
      } catch {
        return error('Not Found');
      }

      // block user if they just joined and are not in the allow list (and allow list is not empty)
      if (
        entitledPeoplePerBoard[board]?.length &&
        !userExistsInDb &&
        !entitledPeoplePerBoard[board]?.includes(userId)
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
    async ({ params: { id: voteId } }) => {
      const userVoteStates = await getUserVoteStates(voteId);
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
