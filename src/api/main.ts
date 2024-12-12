import { Elysia } from 'elysia';
import { createVote, getVoteResults } from './db';
import type { VoteCreationRequest } from '../shared/types/contracts';

const app = new Elysia({ prefix: '/api' })
  .post('/create', async ({ body }) => {
    if (typeof body !== 'string') return;
    const parsedBody: VoteCreationRequest = JSON.parse(body);
    const voteId = await createVote(parsedBody);
    return { voteId };
  })
  .get('/result/:id', async ({ params: { id }, error }) => {
    const voteIdNumber = parseInt(id);
    if (isNaN(voteIdNumber) || voteIdNumber < 1) {
      return error(400); // NoSonar 400 = Bad Request
    }
    const voteResult = getVoteResults(voteIdNumber);
    return { voteResult };
  })
  .ws('/ws', {
    open(ws) {
      ws.send('Hi');
    },
    message(ws, message) {
      console.log('works', ws, message);
      ws.send(message);
    },
  })
  .listen(8000);
