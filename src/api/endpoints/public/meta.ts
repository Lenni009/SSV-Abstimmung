import { getPreferredUserNames, getVoteMeta } from '@/api/db';
import { nameOverrides } from '@/shared/variables/nameOverrides';
import { Id } from '@/shared/types/id';
import { UserPublicId } from '@/shared/types/user';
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
    async ({ query: { userPublicIds } }) => {
      const userObjects = await getPreferredUserNames(userPublicIds);
      const userMapping = userObjects.map<[UserPublicId, string]>(({ id: userPublicId, userId, userName }) => [
        userPublicId,
        nameOverrides[userId] ?? userName,
      ]);
      const returnObj = Object.fromEntries(userMapping);
      return returnObj;
    },
    {
      query: t.Object({ userPublicIds: t.Array(TypeBox(UserPublicId)) }),
    }
  );
