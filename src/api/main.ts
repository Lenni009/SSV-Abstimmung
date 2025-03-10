import { Elysia } from 'elysia';
import { TypeBox } from '@sinclair/typemap';
import {
  getUserIdFromToken,
  getUserVoteCreatorStatus,
  disconnectUser,
  connectUser,
  setBlockStatus,
  getConnectedUsers,
  getUserVoteStates,
  getUserVoteStatus,
  getVoteMeta,
  getUserExistsForVote,
  getNotificationEvent,
} from './db';
import { Id } from '@/shared/types/id';
import { entitledPeoplePerBoard } from './variables/entitledToVote';
import { authEndpoints } from './endpoints/auth';
import { voteEndpoints } from './endpoints/vote';
import { resultEndpoints } from './endpoints/result';
import { voteAdminEndpoints } from './endpoints/voteAdmin';
import { blockEndpoints } from './endpoints/block';
import { socketEndpoints } from './endpoints/socket';

// TODO: The error handling can maybe be improved by grouping endpoints. See https://elysiajs.com/essential/route.html#group

const port = 8001;
const app = new Elysia({ prefix: '/api' })
  .use(authEndpoints)
  .use(voteEndpoints)
  .use(resultEndpoints)
  .use(voteAdminEndpoints)
  .use(blockEndpoints)
  .use(socketEndpoints)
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

      // block user if they just joined and are not in the allow list
      if (!userExistsInDb && !entitledPeoplePerBoard[board].includes(userId)) {
        await setBlockStatus(voteId, userId, true);
      }

      return error('OK');
    },
    {
      params: TypeBox(Id),
    }
  )
  .patch(
    '/checkout/:id',
    async ({ params: { id: voteId }, cookie: { token }, error }) => {
      if (!token.value) return error('Unauthorized');

      try {
        await disconnectUser(voteId, token.value);
      } catch {
        return error('Not Found');
      }

      return error('OK');
    },
    {
      params: TypeBox(Id),
    }
  )
  .get(
    '/users/:id',
    async ({ params: { id: voteId }, cookie: { token }, error }) => {
      if (!token.value) return error('Unauthorized');
      const [connectedUsers, isVoteCreator] = await Promise.all([
        getConnectedUsers(voteId),
        getUserVoteCreatorStatus(voteId, token.value),
      ]);
      if (!isVoteCreator) return error('Forbidden');

      return connectedUsers;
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
  .get(
    '/meta/:id',
    async ({ params: { id: voteId }, error }) => {
      const voteMeta = await getVoteMeta(voteId);
      if (!voteMeta) return error('Not Found');
      return voteMeta;
    },
    {
      params: TypeBox(Id),
    }
  )
  // whether user x has voted yet and whether user x has created the vote
  .get(
    '/uservote/:id',
    async ({ params: { id: voteId }, cookie: { token }, error }) => {
      if (!token.value) return error('Unauthorized');
      const [hasVoted, isCreator] = await Promise.all([
        getUserVoteStatus(voteId, token.value),
        getUserVoteCreatorStatus(voteId, token.value),
      ]);
      return { hasVoted, isCreator };
    },
    {
      params: TypeBox(Id),
    }
  )
  .get('/notification', async ({ cookie: { token }, error }) => {
    if (!token.value) return error('Unauthorized');
    const notification = await getNotificationEvent(token.value);
    return notification;
  })
  .listen(port);

export type App = typeof app;
