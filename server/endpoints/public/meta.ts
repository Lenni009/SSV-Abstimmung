import { getPreferredUserNames, getVoteMeta } from '@@/server/db';
import { nameOverrides } from '@@/server/variables/nameOverrides';
import { Id } from '#shared/types/id';
import { UserPublicId, type UserNameObj } from '#shared/types/user';
import { TypeBox } from '@sinclair/typemap';
import { Elysia, t } from 'elysia';

export const metaEndpoints = new Elysia({ name: 'meta' })
  .get(
    '/meta/:id',
    async ({ params: { id: voteId }, status }) => {
      const voteMeta = await getVoteMeta(voteId);
      if (!voteMeta) return status('Not Found');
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
      const userMapping = userObjects.map<[UserPublicId, UserNameObj]>(
        ({ id: userPublicId, userId, userName, customName, changedAt }) => [
          userPublicId,
          {
            userName: customName ?? userName,
            isNameChanged: Boolean(customName) && (nameOverrides[userId] ?? 0) < changedAt,
          },
        ]
      );
      const returnObj = Object.fromEntries(userMapping);
      return returnObj;
    },
    {
      query: t.Object({ userPublicIds: t.Array(TypeBox(UserPublicId)) }),
    }
  );
