import { getConnectedUsers, getUserVoteCreatorStatus } from '~~/server/db';
import { errors } from '~~/server/variables/errors';

export default defineEventHandler(async (event) => {
  const { userId } = event.context;
  if (!userId) throw errors.Unauthorized;

  const { id: voteId } = await getValidatedRouterParams(event, Id.parse);

  const [connectedUsers, isVoteCreator] = await Promise.all([
    getConnectedUsers(voteId),
    getUserVoteCreatorStatus(voteId, userId),
  ]);
  if (!isVoteCreator) throw errors.Forbidden;

  const returnData = UserObj.array().parse(connectedUsers);
  return returnData;
});
