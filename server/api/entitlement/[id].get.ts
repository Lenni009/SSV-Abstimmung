import { errors } from '#server/variables/errors';
import { getUserEntitlementStatus } from '#server/db/queries';

export default defineEventHandler(async (event) => {
  const { userId } = event.context;
  if (!userId || typeof userId !== 'string') throw errors.Unauthorized;

  const { id: voteId } = await getValidatedRouterParams(event, Id.parse);

  const isEntitled = await getUserEntitlementStatus(voteId, userId);
  return { isEntitled };
});
