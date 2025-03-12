import { Elysia } from 'elysia';
import { metaEndpoints } from './meta';
import { resultEndpoints } from './result';
import { socketEndpoints } from './socket';

export const publicEndpoints = new Elysia({ name: 'public' })
  .use(metaEndpoints)
  .use(resultEndpoints)
  .use(socketEndpoints);
