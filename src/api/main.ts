import { Elysia } from 'elysia';
import {
  closeVote,
  createVote,
  getAuthorisationStatus,
  getClosedVotes,
  getVoteCreator,
  getVoteData,
  getVoteResults,
  storeToken,
} from './db';
import type { LoginRequest, VoteCreationRequest, VoteDataResponse } from '../shared/types/contracts';

new Elysia({ prefix: '/api' })
  .post('/create', async ({ body, cookie: { token }, error }) => {
    if (typeof body !== 'string') return error(400); // NoSonar 400 = Bad Request
    if (!token.value) return error(401); // NoSonar 401 = Not Authorized
    const userId = getAuthorisationStatus(token.value);
    const parsedBody: VoteCreationRequest = JSON.parse(body);
    const voteId = await createVote(parsedBody, await userId);
    return { voteId };
  })
  .post('/login', async ({ body, cookie: { token }, error }) => {
    if (typeof body !== 'string') return error(400); // NoSonar 400 = Bad Request;
    const parsedBody: LoginRequest = JSON.parse(body);
    const { userName } = parsedBody;
    const hashedUserName = await Bun.password.hash(userName);
    const userToken = btoa(hashedUserName);
    storeToken(userName, userToken);
    token.set({
      value: userToken,
      maxAge: 60 * 60 * 24, // 24h,
    });
    return error(200); // NoSonar 200 = OK; this is here because otherwise the cookie wouldn't be sent for some reason I guess
  })
  .get('/result/:id', async ({ params: { id }, error }) => {
    const voteIdNumber = parseInt(id);
    if (isNaN(voteIdNumber) || voteIdNumber < 1) {
      return error(400); // NoSonar 400 = Bad Request
    }
    const voteResult = getVoteResults(voteIdNumber);
    return { voteResult };
  })
  .get('/results', async () => {
    const closedVotes = getClosedVotes();
    return closedVotes;
  })
  .patch('/close/:id', async ({ params: { id }, cookie: { token }, error }) => {
    const voteId = parseInt(id);
    if (isNaN(voteId) || voteId < 1) return error(400); // NoSonar 400 = Bad Request
    const userIdPromise = getAuthorisationStatus(token.value ?? '');
    const voteCreatorPromise = getVoteCreator(voteId);
    const [userId, voteCreator] = await Promise.all([userIdPromise, voteCreatorPromise]);
    const isAuthorised = voteCreator === userId;
    if (!isAuthorised) return error(401); // NoSonar 401 = Not Authorized
    closeVote(voteId);
    return error(200); // NoSonar 200 = OK; this is here so SonarQube doesn't complain
  })
  .get('/vote/:id', async ({ params: { id }, cookie: { token }, error }) => {
    const voteId = parseInt(id);
    if (isNaN(voteId) || voteId < 1) return error(400); // NoSonar 400 = Bad Request
    // TODO: add authorisation verification
    const voteData = await getVoteData(voteId);

    const result = voteData.reduce<VoteDataResponse>(
      (acc, item) => {
        // Initialize the accumulated result if it's empty
        if (!acc.title) {
          acc.title = item.title ?? '';
          acc.isPersonVote = Boolean(item.isPersonVote);
          acc.candidates = [];
        }

        // Push the candidate to the candidates array
        if (item.candidate) acc.candidates.push(item.candidate);

        return acc;
      },
      { title: '', isPersonVote: false, candidates: [] }
    );
    return result;
  })
  .ws('/ws', {
    open(ws) {
      ws.send('Hi');
    },
    message(ws, message) {
      console.log(message);
      ws.send(Math.random());
    },
  })
  .listen(8000);
