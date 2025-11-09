import { Elysia } from 'elysia';
import { blockEndpoints } from './block';
import { notificationEndpoints } from './notification';
import { voteEndpoints } from './vote';
import { voteAdminEndpoints } from './voteAdmin';
import { userEndpoints } from './user';

export const authenticatedEndpoints = new Elysia({ name: 'authenticated' })
  .use(blockEndpoints)
  .use(notificationEndpoints)
  .use(voteEndpoints)
  .use(voteAdminEndpoints)
  .use(userEndpoints);
