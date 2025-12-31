import { getConnectedUsers, getUserVoteCreatorStatus, getVoteMeta } from '@@/server/db/queries';
import { errors } from '@@/server/variables/errors';

export default defineEventHandler(async (event) => {
  const { userId } = event.context;
  if (!userId) throw errors.Unauthorized;

  const { id: voteId } = await getValidatedRouterParams(event, Id.parse);

  const [connectedUsers, isVoteCreator, voteMeta] = await Promise.all([
    getConnectedUsers(voteId),
    getUserVoteCreatorStatus(voteId, userId),
    getVoteMeta(voteId),
  ]);

  if (!voteMeta || voteMeta.isDeleted) throw errors['Not Found'];
  if (!isVoteCreator || voteMeta.hasStarted) throw errors.Forbidden;

  const returnData = UserObj.array().parse(connectedUsers);
  return returnData;
});
