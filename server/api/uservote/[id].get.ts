import { getUserVoteStatus, getUserVoteCreatorStatus } from '@@/server/db/queries';
import { errors } from '@@/server/variables/errors';

export default defineEventHandler(async (event) => {
  const { userId } = event.context;
    if (!userId || typeof userId !== 'string') throw errors.Unauthorized;

  const { id: voteId } = await getValidatedRouterParams(event, Id.parse);

  const [hasVoted, isCreator] = await Promise.all([
    getUserVoteStatus(voteId, userId),
    getUserVoteCreatorStatus(voteId, userId),
  ]);
  return { hasVoted, isCreator };
});
