import { getVoteMeta } from '@/api/db';
import { Id } from '@/shared/types/id';
import { TypeBox } from '@sinclair/typemap';
import { Elysia } from 'elysia';

export const metaEndpoints = new Elysia({ name: 'meta' }).get(
  '/meta/:id',
  async ({ params: { id: voteId }, error }) => {
    const voteMeta = await getVoteMeta(voteId);
    if (!voteMeta) return error('Not Found');
    return voteMeta;
  },
  {
    params: TypeBox(Id),
  }
);
