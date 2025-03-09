import { Elysia, t } from 'elysia';
import { TypeBox } from '@sinclair/typemap';
import {
  closeVote,
  createVote,
  getUserIdFromToken,
  getClosedVotes,
  getUserBlockStatus,
  getUserVoteCreatorStatus,
  startVote,
  storeToken,
  disconnectUser,
  connectUser,
  setBlockStatus,
  getConnectedUsers,
  revokeToken,
  addPersonBallot,
  addNormalBallot,
  setUserVoteStatus,
  getUserVoteStates,
  getUserVoteStatus,
  getVoteMeta,
  getPersonVoteResults,
  getNormalVoteResults,
  getCandidates,
  enterPersonAutoAbstain,
  enterNormalAutoAbstain,
  setEntitlement,
  getEntitledPeople,
  getAutoAbstainVoters,
  getVoteStartedStatus,
  getUserExistsForVote,
  getUserVoteEntitlementStatus,
  getNotificationEvent,
} from './db';
import {
  VoteCreationRequest,
  VoteDataResponse,
  VoteSubmission,
  type PersonVote,
  type VoteObject,
} from '../shared/types/vote';
import { LoginRequest } from '../shared/types/auth';
import type { VoteResultsResponse } from '../shared/types/results';
import { webSocketMessages } from '@/shared/variables/websocket';
import { voteOptions } from '@/shared/variables/voteOptions';
import { pageSize } from '@/shared/variables/pagination';
import { amountOfValidVotes } from '@/shared/variables/vote';
import { convertToPersonVoteStructure, generateDetailItem, generateNumberResults } from './helpers/dataTransform';
import { QueryObject } from '@/shared/types/voteList';
import { Id } from '@/shared/types/id';
import { entitledPeoplePerBoard } from './variables/entitledToVote';

// TODO: The error handling can maybe be improved by grouping endpoints. See https://elysiajs.com/essential/route.html#group

const port = 8001;
const app = new Elysia({ prefix: '/api' })
  .post(
    '/create',
    async ({ body, cookie: { token }, error }) => {
      if (!token.value) return error('Unauthorized');
      const userId = await getUserIdFromToken(token.value);
      if (!userId) return error('Unauthorized');
      const voteId = await createVote(body, userId);
      return { voteId };
    },
    {
      body: TypeBox(VoteCreationRequest),
    }
  )
  .post(
    '/login',
    async ({ body: { userName }, cookie: { token }, error }) => {
      const hashedUserName = await Bun.password.hash(userName);
      const userToken = btoa(hashedUserName);
      await storeToken(userName, userToken);
      token.set({
        value: userToken,
        maxAge: 60 * 60 * 24, // 24h,
      });
      return error('OK'); // this is here because otherwise the cookie wouldn't be sent for some reason I guess
    },
    {
      body: TypeBox(LoginRequest),
    }
  )
  .post('/logout', async ({ cookie: { token }, error }) => {
    if (!token.value) return error('Unauthorized');
    await revokeToken(token.value);
    token.remove();
    return error('OK'); // this is here because otherwise the cookie wouldn't be sent for some reason I guess
  })
  .get('/auth', async ({ cookie: { token }, error }) => {
    if (!token.value) return error('Unauthorized');
    const userId = await getUserIdFromToken(token.value);
    if (!userId) return error('Unauthorized');
    return { userId };
  })
  // get vote result for a single voteId
  .get(
    '/result/:id',
    async ({ params: { id: voteId }, error }) => {
      const [voteMetaData, autoAbstainVoters, presentPeople] = await Promise.all([
        getVoteMeta(voteId),
        getAutoAbstainVoters(voteId),
        getEntitledPeople(voteId),
      ]);

      if (!voteMetaData) return error('Not Found');

      const { isSecret, isPersonVote, isClosed } = voteMetaData;

      if (!isClosed) return error('Forbidden');

      if (isPersonVote) {
        const [candidates, personVoteResults] = await Promise.all([
          getCandidates(voteId),
          getPersonVoteResults(voteId),
        ]);
        return generateVoteData(personVoteResults, candidates);
      } else {
        const normalVoteResults = await getNormalVoteResults(voteId);
        const transformedNormalVoteResults = normalVoteResults.map(convertToPersonVoteStructure);
        return generateVoteData(transformedNormalVoteResults, Object.values(voteOptions));
      }

      function generateVoteData(voteResults: PersonVote[], votingOptions: string[]): VoteResultsResponse {
        const voteNumbers = generateNumberResults(voteResults);

        for (const option of votingOptions) {
          voteNumbers[option] ??= 0;
        }

        const voteData: VoteResultsResponse = {
          presentPeople,
          autoAbstainAmount: autoAbstainVoters.length,
          voteNumbers: voteNumbers,
        };

        if (!isSecret) {
          const voteDetails = voteResults.map((vote) => generateDetailItem(vote, autoAbstainVoters));
          voteData.voteDetails = voteDetails;
        }

        return voteData;
      }
    },
    {
      params: TypeBox(Id),
    }
  )
  // get all closed votes (for dashboard table)
  .get(
    '/results',
    async ({ query: { offset, searchText, board, date, myVotes }, cookie: { token } }) => {
      const closedVotes: VoteObject[] = await getClosedVotes(
        searchText,
        board,
        date || undefined,
        myVotes,
        token.value
      );
      const totalVotes = closedVotes.length;
      const votes = closedVotes.slice(offset, offset + pageSize + 1);
      return { totalVotes, votes };
    },
    {
      query: TypeBox(QueryObject),
    }
  )
  // close vote
  .patch(
    '/close/:id',
    async ({ params: { id: voteId }, cookie: { token }, error }) => {
      if (!token.value) return error('Unauthorized');
      const isVoteCreator = await getUserVoteCreatorStatus(voteId, token.value);
      if (!isVoteCreator) return error('Forbidden');
      const [voteMeta, peopleNotVoted] = await Promise.all([getVoteMeta(voteId), getAutoAbstainVoters(voteId)]);
      if (!voteMeta) return error('Not Found');
      const { isPersonVote, isSecret } = voteMeta;
      const autoAbstainEntries = peopleNotVoted.map((userId) => {
        const userIdToEnterInDB = isSecret ? null : userId;
        if (isPersonVote) {
          return enterPersonAutoAbstain(voteId, userIdToEnterInDB);
        } else {
          return enterNormalAutoAbstain(voteId, userIdToEnterInDB);
        }
      });
      await Promise.all(autoAbstainEntries);
      await closeVote(voteId);
      return error('OK'); // this is here so SonarQube doesn't complain
    },
    {
      params: TypeBox(Id),
    }
  )
  // get vote data for voting
  .get(
    '/vote/:id',
    async ({ params: { id: voteId }, cookie: { token }, error }) => {
      if (!token.value) return error('Unauthorized');
      const [voteMeta, candidates] = await Promise.all([getVoteMeta(voteId), getCandidates(voteId)]);
      if (!voteMeta) return error('Not Found');

      const data = VoteDataResponse.parse({ ...voteMeta, candidates });

      return data;
    },
    {
      params: TypeBox(Id),
    }
  )
  .post(
    '/vote/:id',
    async ({ body: voteData, params: { id: voteId }, cookie: { token }, error }) => {
      if (!token.value) return error('Unauthorized');

      const [voteMeta, isAllowedToVote, userId, hasVoted] = await Promise.all([
        getVoteMeta(voteId),
        getUserVoteEntitlementStatus(voteId, token.value),
        getUserIdFromToken(token.value),
        getUserVoteStatus(voteId, token.value),
      ]);

      if (hasVoted) return error('Conflict');

      if (!voteMeta || !userId) return error('Not Found');
      const { isSecret, hasStarted, isClosed, isPersonVote } = voteMeta;

      const isOpen = hasStarted && !isClosed;
      if (!isOpen || !isAllowedToVote) return error('Forbidden');

      if ((isPersonVote && voteData.voteType !== 'person') || (!isPersonVote && voteData.voteType !== 'normal'))
        return error('Bad Request');

      const userIdToEnterInDB = isSecret ? null : userId;
      if (voteData.voteType === 'normal') {
        if (!Object.values(voteOptions).includes(voteData.vote)) return error('Bad Request');
        await addNormalBallot(voteId, userIdToEnterInDB, voteData);
      } else {
        voteData.votes = voteData.votes.slice(0, amountOfValidVotes).filter(Boolean);
        await addPersonBallot(voteId, userIdToEnterInDB, voteData);
      }
      await setUserVoteStatus(voteId, userId);
      return error('OK');
    },
    {
      body: TypeBox(VoteSubmission),
      params: TypeBox(Id),
    }
  )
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
    '/start/:id',
    async ({ params: { id: voteId }, cookie: { token }, error }) => {
      if (!token.value) return error('Unauthorized');
      const [isVoteCreator, connectedPeople] = await Promise.all([
        getUserVoteCreatorStatus(voteId, token.value),
        getConnectedUsers(voteId),
      ]);
      if (!isVoteCreator) return error('Forbidden');
      const entitledPeople = connectedPeople
        .filter(({ isBlocked }) => !isBlocked)
        .map(({ userId }) => setEntitlement(voteId, userId));
      await Promise.all(entitledPeople);
      await startVote(voteId);
      return error('OK');
    },
    {
      params: TypeBox(Id),
    }
  )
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
  .ws('/ws/:id', {
    body: t.String(),
    params: TypeBox(Id),
    response: t.String(),
    open(ws) {
      ws.subscribe(ws.data.params.id.toString());
    },
    async message(ws, message) {
      if (message === webSocketMessages.heartBeatMessage) {
        ws.send(webSocketMessages.heartBeatResponse);
      } else {
        // only the vote creator can announce start and end
        if (message === webSocketMessages.start || message === webSocketMessages.end) {
          const voteId = ws.data.params.id;
          const token = ws.data.cookie.token.value;
          if (!token || voteId <= 0) return;
          const isVoteCreator = await getUserVoteCreatorStatus(voteId, token);
          if (!isVoteCreator) return;
        }
        ws.publish(ws.data.params.id.toString(), message);
      }
    },
    close: async (ws) => {
      const voteId = ws.data.params.id;
      const token = ws.data.cookie.token.value;
      if (token && voteId > 0) {
        await disconnectUser(voteId, token);
        ws.publish(ws.data.params.id.toString(), webSocketMessages.user);
      }
      ws.unsubscribe(ws.data.params.id.toString());
    },
  })
  .listen(port);

export type App = typeof app;
