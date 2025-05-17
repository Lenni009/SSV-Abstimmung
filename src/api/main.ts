import { Elysia } from 'elysia';
import { TypeBox } from '@sinclair/typemap';
import { getUserVoteStates, getVoteMeta } from './db';
import { Id } from '@/shared/types/id';
import { authenticatedEndpoints } from './endpoints/authenticated';
import { publicEndpoints } from './endpoints/public';
import { authEndpoints } from './endpoints/auth';
import { bearer } from '@elysiajs/bearer';

const port = 8001;
const app = new Elysia({ prefix: '/api' })
  .use(bearer())
  .use(authEndpoints)
  .use(publicEndpoints)
  .use(authenticatedEndpoints)
  // get amount of users who have voted (x users have voted, y users have not voted)
  .get(
    '/uservotes/:id',
    async ({ params: { id: voteId }, status }) => {
      const [userVoteStates, voteMeta] = await Promise.all([getUserVoteStates(voteId), getVoteMeta(voteId)]);
      if (!voteMeta?.hasStarted) return status('Forbidden');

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
