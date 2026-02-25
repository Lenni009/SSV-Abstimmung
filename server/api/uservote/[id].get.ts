import { getUserVoteCreatorStatus, getUserVoteStatus } from '#server/db/queries';
import { errors } from '#server/variables/errors';

export default defineEventHandler(async (event) => {
  const { userId: emailHash } = event.context;
  if (!emailHash || typeof emailHash !== 'string') throw errors.Unauthorized;

  const { id: voteId } = await getValidatedRouterParams(event, Id.parse);

  const [hasVoted, isCreator] = await Promise.all([
    getUserVoteStatus(voteId, emailHash),
    getUserVoteCreatorStatus(voteId, emailHash),
  ]);
  return { hasVoted, isCreator };
});
