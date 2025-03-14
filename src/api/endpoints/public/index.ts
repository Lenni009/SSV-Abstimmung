import { Elysia } from 'elysia';
import { metaEndpoints } from './meta';
import { resultsEndpoints } from './results';
import { socketEndpoints } from './socket';

export const publicEndpoints = new Elysia({ name: 'public' })
  .use(metaEndpoints)
  .use(resultsEndpoints)
  .use(socketEndpoints);
