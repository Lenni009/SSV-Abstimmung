import { Application } from '@oak/oak/application';
import { Router } from '@oak/oak/router';
import { oakCors } from '@tajpouria/cors';
import { createVote } from './db';
import type { VoteCreationRequest } from '../shared/types/contracts';

const router = new Router();
router.post('/create', async (context) => {
  const parsedBody: VoteCreationRequest = await context.request.body.json();
  console.log(parsedBody);
  const voteId = await createVote(parsedBody);
  context.response.body = { voteId };
});

const app = new Application();
// TODO: Set up CI/CD to generate env file with "ENV=prod"
if (process.env.ENV !== 'prod') app.use(oakCors()); // Enable CORS for All Routes while not in prod
app.use(router.routes());
app.use(router.allowedMethods());

await app.listen({ port: 8000 });
