import { getPreferredUserNames, getVoteMeta } from '@/api/db';
import { nameOverrides } from '@/api/variables/nameOverrides';
import { Id } from '@/shared/types/id';
import { TypeBox } from '@sinclair/typemap';
import { Elysia, t } from 'elysia';

export const metaEndpoints = new Elysia({ name: 'meta' })
  .get(
    '/meta/:id',
    async ({ params: { id: voteId }, error }) => {
      const voteMeta = await getVoteMeta(voteId);
      if (!voteMeta) return error('Not Found');
      return voteMeta;
    },
    {
      params: TypeBox(Id),
    }
  )
  .get(
    '/useralias',
    async ({ query: { indices: userIndices } }) => {
      const userObjects = await getPreferredUserNames(userIndices);
      const userMapping = userObjects.map<[number, string]>(({ userIndex, userId }) => [
        userIndex,
        nameOverrides[userId],
      ]);
      const returnObj = Object.fromEntries(userMapping);
      return returnObj;
    },
    {
      query: t.Object({ indices: t.Array(t.Number({ minimum: 1 })) }),
    }
  );
