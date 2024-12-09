import { Elysia } from 'elysia';
import { cors } from '@elysiajs/cors';
import { createVote } from './db';
import type { VoteCreationRequest } from '../shared/types/contracts';

const app = new Elysia()
  .post('/create', async ({ body }) => {
    if (typeof body !== 'string') return;
    const parsedBody: VoteCreationRequest = JSON.parse(body);
    const voteId = await createVote(parsedBody);
    return { voteId };
  })
  .ws('/wss', {
    message(ws, message) {
      console.log('works', ws, message);
      ws.send(message);
    },
  });

// TODO: Set up CI/CD to generate env file with "ENV=prod"
if (process.env.ENV !== 'prod') app.use(cors()); // Enable CORS for All Routes while not in prod

app.listen(8000);
