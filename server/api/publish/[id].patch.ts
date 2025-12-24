import { getUserVoteCreatorStatus, getVoteMeta, publishVote } from '@@/server/db/queries';
import { errors } from '@@/server/variables/errors';

export default defineEventHandler(async (event) => {
  const { userId } = event.context;
  if (!userId) throw errors.Unauthorized;

  const { id: voteId } = await getValidatedRouterParams(event, Id.parse);

  const [isVoteCreator, voteMeta] = await Promise.all([getUserVoteCreatorStatus(voteId, userId), getVoteMeta(voteId)]);

  if (!voteMeta || voteMeta.isDeleted) throw errors['Not Found'];
  const voteInProgress = voteMeta.hasStarted && !voteMeta.isClosed;
  if (!isVoteCreator || voteInProgress) throw errors.Forbidden;

  await publishVote(voteId);
});
