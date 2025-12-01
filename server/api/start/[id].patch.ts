import { getUserVoteCreatorStatus, getConnectedUsers, setEntitlement, startVote, getVoteMeta } from '@@/server/db/queries';
import { errors } from '@@/server/variables/errors';

export default defineEventHandler(async (event) => {
  const { userId } = event.context;
  if (!userId) throw errors.Unauthorized;

  const { id: voteId } = await getValidatedRouterParams(event, Id.parse);

  const [isVoteCreator, connectedUsers, voteMeta] = await Promise.all([
    getUserVoteCreatorStatus(voteId, userId),
    getConnectedUsers(voteId),
    getVoteMeta(voteId),
  ]);

  if (!voteMeta || voteMeta.isDeleted) throw errors['Not Found'];
  if (!isVoteCreator) throw errors.Forbidden;

  const entitledPeople = ConnectedUser.array()
    .parse(connectedUsers)
    .filter(({ isBlocked }) => !isBlocked)
    .map(({ userId: entitledUserId }) => setEntitlement(voteId, entitledUserId));
  await Promise.all(entitledPeople);
  await startVote(voteId);
});
