import { getUserVoteCreatorStatus, startVote, getVoteMeta, toggleVoteJoin } from '@@/server/db/queries';
import { errors } from '@@/server/variables/errors';

export default defineEventHandler(async (event) => {
  const { userId } = event.context;
    if (!userId || typeof userId !== 'string') throw errors.Unauthorized;

  const { id: voteId } = await getValidatedRouterParams(event, Id.parse);

  const [isVoteCreator, voteMeta] = await Promise.all([getUserVoteCreatorStatus(voteId, userId), getVoteMeta(voteId)]);

  if (!voteMeta || voteMeta.isDeleted) throw errors['Not Found'];
  if (!isVoteCreator) throw errors.Forbidden;

  await toggleVoteJoin(voteId, false); // ensure joining is disabled, even though that should technically not be necessary
  await startVote(voteId);
});
