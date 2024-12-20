import { Elysia } from 'elysia';
import {
  closeVote,
  createVote,
  getAuthorisationStatus,
  getClosedVotes,
  getVoteCreator,
  getVoteResults,
  storeToken,
} from './db';
import type { LoginRequest, VoteCreationRequest } from '../shared/types/contracts';

new Elysia({ prefix: '/api' })
  .post('/create', async ({ body, cookie: { token }, error }) => {
    if (typeof body !== 'string') return;
    if (!token.value) return error(401); // 401 = Not Authorized
    const userId = getAuthorisationStatus(token.value);
    const parsedBody: VoteCreationRequest = JSON.parse(body);
    const voteId = await createVote(parsedBody, await userId);
    return { voteId };
  })
  .post('/login', async ({ body }) => {
    if (typeof body !== 'string') return;
    const parsedBody: LoginRequest = JSON.parse(body);
    const { userName } = parsedBody;
    const hashedUserName = await Bun.password.hash(userName);
    const token = btoa(hashedUserName);
    storeToken(userName, token);
    return { token };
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
  .post('/close', async ({ body, cookie: { token } }) => {
    if (typeof body !== 'string') return;
    // TODO: parsedBody is `any`
    const parsedBody = JSON.parse(body);
    const voteId = parsedBody.voteId;
    const userIdPromise = getAuthorisationStatus(token.value ?? '');
    const voteCreatorPromise = getVoteCreator(voteId);
    const [userId, voteCreator] = await Promise.all([userIdPromise, voteCreatorPromise]);
    const isAuthorised = voteCreator === userId;
    if (isAuthorised) closeVote(voteId);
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
