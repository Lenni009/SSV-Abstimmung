import { getUserVoteCreatorStatus, markVoteAsDeleted } from '~~/server/db';
import { errors } from '~~/server/variables/errors';

export default defineEventHandler(async (event) => {
  const { userId } = event.context;
  if (!userId) throw errors.Unauthorized;

  const { id: voteId } = await getValidatedRouterParams(event, Id.parse);

  const isVoteCreator = await getUserVoteCreatorStatus(voteId, userId);
  if (!isVoteCreator) throw errors.Forbidden;

  await markVoteAsDeleted(voteId);
});
