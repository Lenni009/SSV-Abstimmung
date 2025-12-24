import { z } from 'zod';
import { getPreferredUserNames } from '@@/server/db/queries';
import { UserPublicId, type UserNameObj } from '#shared/types/user';
import { nameOverrides } from '@@/server/variables/nameOverrides';

export default defineEventHandler(async (event) => {
  const querySchema = z
    .object({ userPublicIds: z.union([z.uuidv7(), z.uuidv7().array()]) })
    .transform(({ userPublicIds }) => ({
      userPublicIds: [userPublicIds].flat(),
    }));

  const { userPublicIds } = await getValidatedQuery(event, querySchema.parse);

  const userObjects = await getPreferredUserNames(userPublicIds);
  const userMapping = userObjects.map<[UserPublicId, UserNameObj]>(
    ({ id: userPublicId, userId, userName, customName, changedAt }) => [
      userPublicId,
      {
        userName: customName ?? userName,
        isNameChanged: Boolean(customName) && (nameOverrides[userId] ?? 0) < changedAt,
      },
    ],
  );
  const returnObj = Object.fromEntries(userMapping);
  return returnObj;
});
