import type { UserNameObj, UserPublicId } from '#shared/types/user';
import { getPreferredUserNames } from '#server/db/queries';
import { z } from 'zod';

export default defineEventHandler(async (event) => {
  const querySchema = z
    .object({ userPublicIds: z.union([z.uuidv7(), z.uuidv7().array()]) })
    .transform(({ userPublicIds: ids }) => ({
      userPublicIds: [ids].flat(),
    }));

  const { userPublicIds } = await getValidatedQuery(event, querySchema.parse);

  const userObjects = await getPreferredUserNames(userPublicIds);
  const userMapping = userObjects.map<[UserPublicId, UserNameObj]>(
    ({ id: userPublicId, emailHash, userName, customName, changedAt }) => [
      userPublicId,
      getUserNameReturnObj({ userName, customName, changedAt }, emailHash),
    ],
  );
  const returnObj = Object.fromEntries(userMapping);
  return returnObj;
});
