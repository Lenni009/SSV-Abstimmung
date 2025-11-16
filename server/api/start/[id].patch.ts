import { getUserVoteCreatorStatus, getConnectedUsers, setEntitlement, startVote } from '~~/server/db';
import { errors } from '~~/server/variables/errors';

export default defineEventHandler(async (event) => {
  const { userId } = event.context;
  if (!userId) throw errors.Unauthorized;

  const { id: voteId } = await getValidatedRouterParams(event, Id.parse);

  const [isVoteCreator, connectedUsers] = await Promise.all([
    getUserVoteCreatorStatus(voteId, userId),
    getConnectedUsers(voteId),
  ]);
  if (!isVoteCreator) throw errors.Forbidden;

  const entitledPeople = ConnectedUser.array()
    .parse(connectedUsers)
    .filter(({ isBlocked }) => !isBlocked)
    .map(({ userId: entitledUserId }) => setEntitlement(voteId, entitledUserId));
  await Promise.all(entitledPeople);
  await startVote(voteId);
});
