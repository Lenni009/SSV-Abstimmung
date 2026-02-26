import { getConnectedUsers, getUserVoteCreatorStatus, getVoteMeta } from '#server/db/queries';
import { errors } from '#server/variables/errors';

export default defineEventHandler(async (event) => {
  const { emailHash } = event.context;
  if (!emailHash || typeof emailHash !== 'string') throw errors.unauthorized;

  const { id: voteId } = await getValidatedRouterParams(event, Id.parse);

  const [connectedUsers, isVoteCreator, voteMeta] = await Promise.all([
    getConnectedUsers(voteId),
    getUserVoteCreatorStatus(voteId, emailHash),
    getVoteMeta(voteId),
  ]);

  if (!voteMeta || voteMeta.isDeleted) throw errors.notFound;
  if (!isVoteCreator || voteMeta.hasStarted) throw errors.forbidden;

  return connectedUsers;
});
