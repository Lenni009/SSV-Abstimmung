import { Application } from 'jsr:@oak/oak/application';
import { Router } from 'jsr:@oak/oak/router';
import { oakCors } from 'https://deno.land/x/cors@v1.2.2/mod.ts';
import { createVote } from './db.ts';
import type { VoteCreationRequest } from '../shared/types/contracts.ts';

const router = new Router();
router.post('/create', async (context) => {
  const parsedBody: VoteCreationRequest = await context.request.body.json();
  console.log(parsedBody);
  const voteId = await createVote(parsedBody);
  context.response.body = { voteId };
});

const app = new Application();
// TODO: Set up CI/CD to generate env file with "ENV=prod"
if (Deno.env.get('ENV') !== 'prod') app.use(oakCors()); // Enable CORS for All Routes while not in prod
app.use(router.routes());
app.use(router.allowedMethods());

await app.listen({ port: 8000 });
