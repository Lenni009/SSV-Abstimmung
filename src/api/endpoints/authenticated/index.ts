import { Elysia, t } from 'elysia';
import { blockEndpoints } from './block';
import { notificationEndpoints } from './notification';
import { voteEndpoints } from './vote';
import { voteAdminEndpoints } from './voteAdmin';

export const authenticatedEndpoints = new Elysia({ name: 'authenticated' })
  .use(blockEndpoints)
  .use(notificationEndpoints)
  .use(voteEndpoints)
  .use(voteAdminEndpoints);
