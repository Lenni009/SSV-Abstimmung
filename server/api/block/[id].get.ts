import { getUserBlockStatus } from '~~/server/db';
import { errors } from '~~/server/variables/errors';

export default defineEventHandler(async (event) => {
  const { id: voteId } = await getValidatedRouterParams(event, Id.parse);
  const { userId } = event.context;

  if (!userId) throw errors.Unauthorized;

  const isBlocked = await getUserBlockStatus(voteId, userId);
  return { isBlocked };
});
