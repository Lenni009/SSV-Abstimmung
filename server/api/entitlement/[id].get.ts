import { getUserVoteEntitlementStatus } from '@@/server/db/queries';
import { errors } from '@@/server/variables/errors';

export default defineEventHandler(async (event) => {
  const { userId } = event.context;
  if (!userId) throw errors.Unauthorized;

  const { id: voteId } = await getValidatedRouterParams(event, Id.parse);

  const isEntitled = await getUserVoteEntitlementStatus(voteId, userId);
  return { isEntitled };
});
