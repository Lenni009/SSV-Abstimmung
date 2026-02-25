import { getUserVoteCreatorStatus, getVoteMeta, markVoteAsDeleted } from '#server/db/queries';
import { errors } from '#server/variables/errors';

export default defineEventHandler(async (event) => {
  const { userId: emailHash } = event.context;
  if (!emailHash || typeof emailHash !== 'string') throw errors.Unauthorized;

  const { id: voteId } = await getValidatedRouterParams(event, Id.parse);

  const [isVoteCreator, voteMeta] = await Promise.all([
    getUserVoteCreatorStatus(voteId, emailHash),
    getVoteMeta(voteId),
  ]);

  if (!voteMeta || voteMeta.isDeleted) throw errors['Not Found'];
  const voteInProcess = voteMeta.hasStarted && !voteMeta.isClosed;
  if (!isVoteCreator || voteInProcess) throw errors.Forbidden;

  await markVoteAsDeleted(voteId);
});
