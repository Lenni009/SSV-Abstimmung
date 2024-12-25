import { Elysia } from 'elysia';
import { cors } from '@elysiajs/cors';
import {
  closeVote,
  createVote,
  getUserIdFromToken,
  getClosedVotes,
  getUserBlockStatus,
  getUserVoteCreatorStatus,
  getVoteData,
  startVote,
  storeToken,
  disconnectUser,
  connectUser,
  setBlockStatus,
  getConnectedUsers,
  revokeToken,
  getVoteEntitlementStatus,
  getVoteOpenStatus,
  addPersonBallot,
  addNormalBallot,
  getVoteSecretStatus,
  setUserVoteStatus,
  getUserVoteStates,
  getUserVoteStatus,
  getVoteResultsMeta,
  getPersonVoteResults,
  getNormalVoteResults,
  getCandidates,
  getPeopleNotVoted,
  enterPersonAutoAbstain,
  enterNormalAutoAbstain,
  setEntitlement,
  getEntitledPeople,
} from './db';
import type {
  BaseVoteResultsResponse,
  LoginRequest,
  NormalVoteResultDetails,
  PersonVoteResultDetails,
  VoteCreationRequest,
  VoteDataResponse,
  VoteResultsResponse,
  VoteSubmission,
} from '../shared/types/contracts';
import { webSocketMessages } from '@/shared/variables/websocket';
import { voteOptions } from '@/shared/variables/voteOptions';
import type { ValueOf } from '@/shared/types/utility';
import { pageSize } from '@/shared/variables/pagination';
import { amounfOfValidVotes } from '@/shared/variables/vote';

// TODO: The error handling can maybe be improved by grouping endpoints. See https://elysiajs.com/essential/route.html#group

new Elysia({ prefix: '/api' })
  .post('/create', async ({ body, cookie: { token }, error }) => {
    if (typeof body !== 'string') return error('Bad Request');
    if (!token.value) return error('Unauthorized');
    const userId = getUserIdFromToken(token.value);
    const parsedBody: VoteCreationRequest = JSON.parse(body);
    const voteId = await createVote(parsedBody, await userId);
    return { voteId };
  })
  .post('/login', async ({ body, cookie: { token }, error }) => {
    if (typeof body !== 'string') return error('Bad Request');
    const parsedBody: LoginRequest = JSON.parse(body);
    const { userName } = parsedBody;
    const hashedUserName = await Bun.password.hash(userName);
    const userToken = btoa(hashedUserName);
    await storeToken(userName, userToken);
    token.set({
      value: userToken,
      maxAge: 60 * 60 * 24, // 24h,
    });
    return error('OK'); // this is here because otherwise the cookie wouldn't be sent for some reason I guess
  })
  .post('/logout', async ({ cookie: { token }, error }) => {
    if (!token.value) return error('Unauthorized');
    await revokeToken(token.value);
    token.remove();
    return error('OK'); // this is here because otherwise the cookie wouldn't be sent for some reason I guess
  })
  .get('/auth', async ({ cookie: { token }, error }) => {
    if (!token.value) return error('Unauthorized');
    const userId = await getUserIdFromToken(token.value);
    return { userId };
  })
  // get vote result for a single voteId
  .get('/result/:id', async ({ params: { id }, error }) => {
    const voteId = parseInt(id);
    if (isNaN(voteId) || voteId < 1) return error('Bad Request');
    const isOpen = await getVoteOpenStatus(voteId);
    if (isOpen) return error('Forbidden');
    const peoplePresentAtVote = getEntitledPeople(voteId);
    const voteMetaData = getVoteResultsMeta(voteId);
    const presentPeople = (await peoplePresentAtVote).map(({ userId }) => userId);
    const {
      isSecret,
      board,
      title,
      isPersonVote,
      createdBy: voteCreator,
      createdAt: voteCreationTimestamp,
    } = await voteMetaData;
    const metaResponse: Omit<BaseVoteResultsResponse, 'voteNumbers'> = {
      title,
      board,
      voteCreator,
      voteCreationTimestamp,
      presentPeople,
      isSecret: Boolean(isSecret),
    };
    if (isPersonVote) {
      const candidatesResult = getCandidates(voteId);
      const votesResult = getPersonVoteResults(voteId);
      const unorderedVoteNumbers: Record<string, number> = {};
      const candidates = await candidatesResult;
      for (const { candidate } of candidates) {
        unorderedVoteNumbers[candidate] ??= 0;
      }
      const votes = await votesResult;
      for (const { person_votes } of votes) {
        const { vote0, vote1, vote2 } = person_votes;
        if (vote0) unorderedVoteNumbers[vote0]++;
        if (vote1) unorderedVoteNumbers[vote1]++;
        if (vote2) unorderedVoteNumbers[vote2]++;
      }

      const voteNumberEntries = Object.entries(unorderedVoteNumbers);
      const orderedVoteNumberEntries = voteNumberEntries.toSorted((a, b) => b[1] - a[1]);
      const voteNumbers = Object.fromEntries(orderedVoteNumberEntries);
      const resultObj: PersonVoteResultDetails[] = votes
        .map(({ user_votes, person_votes }) => {
          const { hasVoted, userId } = user_votes;
          const { vote0, vote1, vote2 } = person_votes;

          return {
            userId: isSecret ? null : userId,
            hasVoted: Boolean(hasVoted),
            votes: isSecret ? [] : [vote0, vote1, vote2].filter(Boolean),
          };
        })
        .toSorted((a, b) => ((a.userId ?? '') < (b.userId ?? '') ? -1 : 1));
      const fullResultObject: VoteResultsResponse = {
        ...metaResponse,
        voteNumbers: voteNumbers,
        voteType: 'person',
        results: resultObj,
      };
      return fullResultObject;
    } else {
      const votesResult = getNormalVoteResults(voteId);
      const voteNumbers: Record<ValueOf<typeof voteOptions>, number> = {
        Ja: 0,
        Nein: 0,
        Enthaltung: 0,
      };
      const votes = await votesResult;
      for (const { normal_votes } of votes) {
        const { agree, disagree, abstain } = normal_votes;
        if (agree) voteNumbers[voteOptions.agree]++;
        if (disagree) voteNumbers[voteOptions.disagree]++;
        if (abstain) voteNumbers[voteOptions.abstain]++;
      }
      const resultObj: NormalVoteResultDetails[] = votes
        .map(({ user_votes, normal_votes }) => {
          const { hasVoted, userId } = user_votes;
          const { agree, disagree, abstain } = normal_votes;

          // if you see this and can improve it, please do so
          let vote: string = '';
          if (!isSecret) {
            if (agree) vote = voteOptions.agree;
            if (disagree) vote = voteOptions.disagree;
            if (abstain) vote = voteOptions.abstain;
          }

          return {
            userId: isSecret ? null : userId,
            hasVoted: Boolean(hasVoted),
            vote,
          };
        })
        .toSorted((a, b) => ((a.userId ?? '') < (b.userId ?? '') ? 0 : 1));

      const fullResultObject: VoteResultsResponse = {
        ...metaResponse,
        voteNumbers: voteNumbers,
        voteType: 'normal',
        results: resultObj,
      };
      return fullResultObject;
    }
  })
  // get all closed votes (for dashboard table)
  .get('/results', async ({ query: { offset, searchText, board, date, myVotes }, cookie: { token } }) => {
    const offsetNumber = parseInt(offset ?? '0');
    const closedVotes = await getClosedVotes(searchText, board, date, myVotes, token.value);
    const totalVotes = closedVotes.length;
    const votes = closedVotes.slice(offsetNumber, offsetNumber + pageSize + 1);
    return { totalVotes, votes };
  })
  // close vote
  .patch('/close/:id', async ({ params: { id }, cookie: { token }, error }) => {
    const voteId = parseInt(id);
    if (isNaN(voteId) || voteId < 1) return error('Bad Request');
    if (!token.value) return error('Unauthorized');
    const isVoteCreator = await getUserVoteCreatorStatus(voteId, token.value);
    if (!isVoteCreator) return error('Forbidden');
    const voteMeta = getVoteResultsMeta(voteId);
    const peopleNotVotedPromise = getPeopleNotVoted(voteId);
    const [{ isPersonVote, isSecret }, peopleNotVoted] = await Promise.all([voteMeta, peopleNotVotedPromise]);
    const autoAbstainEntries = peopleNotVoted.map(({ userId }) => {
      if (isPersonVote) {
        return enterPersonAutoAbstain(voteId, isSecret ? null : userId);
      } else {
        return enterNormalAutoAbstain(voteId, isSecret ? null : userId);
      }
    });
    await Promise.all([autoAbstainEntries]);
    await closeVote(voteId);
    return error('OK'); // this is here so SonarQube doesn't complain
  })
  // get vote data for voting
  .get('/vote/:id', async ({ params: { id }, error }) => {
    const voteId = parseInt(id);
    if (isNaN(voteId) || voteId < 1) return error('Bad Request');
    const voteData = await getVoteData(voteId);

    const result = voteData.reduce<VoteDataResponse>(
      (acc, item) => {
        // Initialize the accumulated result if it's empty
        if (!acc.title) {
          acc.title = item.title ?? '';
          acc.isPersonVote = Boolean(item.isPersonVote);
          acc.candidates = [];
          acc.hasStarted = Boolean(item.hasStarted);
          acc.isClosed = Boolean(item.isClosed);
        }

        // Push the candidate to the candidates array
        if (item.candidate) acc.candidates.push(item.candidate);

        return acc;
      },
      { title: '', isPersonVote: false, candidates: [], hasStarted: false, isClosed: false }
    );
    return result;
  })
  .post('/vote/:id', async ({ body, params: { id }, cookie: { token }, error }) => {
    const voteId = parseInt(id);
    if (isNaN(voteId) || voteId < 1 || typeof body !== 'string') return error('Bad Request');
    if (!token.value) return error('Unauthorized');
    const isOpen = getVoteOpenStatus(voteId);
    const isAllowedToVote = getVoteEntitlementStatus(voteId, token.value);
    if (!(await isOpen) || !(await isAllowedToVote)) return error('Forbidden');
    const voteData: VoteSubmission = JSON.parse(body);
    const isSecret = await getVoteSecretStatus(voteId);
    const userId = await getUserIdFromToken(token.value);
    const userIdToEnterInDB = isSecret ? null : userId;
    if (voteData.voteType === 'normal') {
      if (!Object.values(voteOptions).includes(voteData.vote)) return error('Bad Request');
      await addNormalBallot(voteId, userIdToEnterInDB, voteData);
    } else {
      voteData.votes = voteData.votes.slice(0, amounfOfValidVotes);
      await addPersonBallot(voteId, userIdToEnterInDB, voteData);
    }
    await setUserVoteStatus(voteId, userId);
    return error('OK');
  })
  .get('/block/:id', async ({ params: { id }, cookie: { token }, error }) => {
    const voteId = parseInt(id);
    if (isNaN(voteId) || voteId < 1) return error('Bad Request');
    if (!token.value) return error('Unauthorized');
    const isBlocked = await getUserBlockStatus(voteId, token.value);
    return { isBlocked };
  })
  .patch('/start/:id', async ({ params: { id }, cookie: { token }, error }) => {
    const voteId = parseInt(id);
    if (isNaN(voteId) || voteId < 1) return error('Bad Request');
    if (!token.value) return error('Unauthorized');
    const isVoteCreator = await getUserVoteCreatorStatus(voteId, token.value);
    if (!isVoteCreator) return error('Forbidden');
    const connectedPeople = await getConnectedUsers(voteId);
    const entitledPeople = connectedPeople
      .filter(({ isBlocked }) => !isBlocked)
      .map(({ userId }) => setEntitlement(voteId, userId));
    await Promise.all(entitledPeople);
    await startVote(voteId);
    return error('OK');
  })
  .post('/checkin/:id', async ({ params: { id }, cookie: { token }, error }) => {
    const voteId = parseInt(id);
    if (isNaN(voteId) || voteId < 1) return error('Bad Request');
    if (!token.value) return error('Unauthorized');
    await connectUser(voteId, token.value);
    return error('OK');
  })
  .patch('/checkout/:id', async ({ params: { id }, cookie: { token }, error }) => {
    const voteId = parseInt(id);
    if (isNaN(voteId) || voteId < 1) return error('Bad Request');
    if (!token.value) return error('Unauthorized');
    await disconnectUser(voteId, token.value);
    return error('OK');
  })
  .patch('/block/:id', async ({ params: { id }, body, cookie: { token }, error }) => {
    const voteId = parseInt(id);
    if (isNaN(voteId) || voteId < 1 || typeof body !== 'string') return error('Bad Request');
    if (!token.value) return error('Unauthorized');
    const isVoteCreator = await getUserVoteCreatorStatus(voteId, token.value);
    if (!isVoteCreator) return error('Forbidden');
    const { userId, blockStatus } = JSON.parse(body);
    const isBlocked = await setBlockStatus(voteId, userId, blockStatus);
    return { isBlocked };
  })
  .get('/users/:id', async ({ params: { id }, error }) => {
    const voteId = parseInt(id);
    if (isNaN(voteId) || voteId < 1) return error('Bad Request');
    const connectedUsers = await getConnectedUsers(voteId);
    return connectedUsers;
  })
  // get users who have voted (x users have voted, y users have not voted)
  .get('/uservotes/:id', async ({ params: { id }, error }) => {
    const voteId = parseInt(id);
    if (isNaN(voteId) || voteId < 1) return error('Bad Request');
    const userVoteStates = await getUserVoteStates(voteId);
    const totalAmount = userVoteStates.length;
    const usersWhoVoted = userVoteStates.filter(({ hasVoted }) => hasVoted).length;
    const usersWhoHaventVoted = totalAmount - usersWhoVoted;
    return { voted: usersWhoVoted, notVoted: usersWhoHaventVoted };
  })
  // whether user x has voted yet and whether user x has created the vote
  .get('/uservote/:id', async ({ params: { id }, cookie: { token }, error }) => {
    const voteId = parseInt(id);
    if (isNaN(voteId) || voteId < 1) return error('Bad Request');
    if (!token.value) return error('Unauthorized');
    const hasVotedPromise = getUserVoteStatus(voteId, token.value);
    const isCreatorPromise = getUserVoteCreatorStatus(voteId, token.value);
    const [hasVoted, isCreator] = await Promise.all([hasVotedPromise, isCreatorPromise]);
    return { hasVoted, isCreator };
  })
  .ws('/ws/:id', {
    open(ws) {
      ws.subscribe(ws.data.params.id);
    },
    message(ws, message) {
      if (message === webSocketMessages.heartBeatMessage) {
        ws.send(webSocketMessages.heartBeatResponse);
      } else {
        ws.publish(ws.data.params.id, message);
      }
    },
    close(ws) {
      ws.publish(ws.data.params.id, webSocketMessages.user);
      ws.unsubscribe(ws.data.params.id);
    },
  })
  .use(cors({ origin: process.env.NODE_ENV === 'development' })) // only allow CORS while in dev
  .listen(8000);
