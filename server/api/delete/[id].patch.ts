import { getUserVoteCreatorStatus, getVoteMeta } from '#server/db/queries';
import { errors } from '#server/variables/errors';
import { markVoteAsDeleted } from '#server/db/updates';

export default defineEventHandler(async (event) => {
  const { emailHash } = event.context;
  if (!emailHash || typeof emailHash !== 'string') throw errors.unauthorized;

  const { id: voteId } = await getValidatedRouterParams(event, Id.parse);

  const [isVoteCreator, voteMeta] = await Promise.all([
    getUserVoteCreatorStatus(voteId, emailHash),
    getVoteMeta(voteId),
  ]);

  if (!voteMeta || voteMeta.isDeleted) throw errors.notFound;
  const voteInProcess = voteMeta.hasStarted && !voteMeta.isClosed;
  if (!isVoteCreator || voteInProcess) throw errors.forbidden;

  await markVoteAsDeleted(voteId);
});
